/**
 * Import a "My Finances" .mmbackup (SQLite) into Neon Postgres.
 *
 * Usage:
 *   npx tsx scripts/import-backup.ts [path-to-MyFinance.db] [--account-name "Ljubica"]
 *
 * Defaults to backups/MyFinance.db. Reads DATABASE_URL from .env.local.
 * Idempotent: legacyUid columns + name matching prevent duplicates.
 *
 * --account-name: put the backup's accounts under this name (e.g. the family
 * member's name) instead of merging into an existing account by legacyUid.
 * Categories always merge: first by legacyUid, then by name+type.
 */
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/db/schema";
import { DEFAULT_CATEGORIES } from "../src/lib/defaults";

function loadEnv() {
  const p = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

function androidColorToHex(value: number | null): string | null {
  if (value == null || value === 0) return null;
  const hex = (value >>> 0).toString(16).padStart(8, "0");
  return `#${hex.slice(2)}`; // drop alpha, keep RGB
}

const rawArgs = process.argv.slice(2);
const DRY_RUN = rawArgs.includes("--dry-run");
const accountNameIdx = rawArgs.indexOf("--account-name");
const accountName =
  accountNameIdx >= 0 ? rawArgs[accountNameIdx + 1] : undefined;
const args = rawArgs.filter(
  (a, i) =>
    a !== "--dry-run" &&
    a !== "--account-name" &&
    !(accountNameIdx >= 0 && i === accountNameIdx + 1),
);

loadEnv();
if (!DRY_RUN && !process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Fill it in .env.local first.");
  process.exit(1);
}

const dbPath = path.resolve(args[0] ?? path.join("backups", "MyFinance.db"));
if (!fs.existsSync(dbPath)) {
  console.error(`Backup file not found: ${dbPath}`);
  process.exit(1);
}

const sqlite = new Database(dbPath, { readonly: true });
const db = drizzle(neon(process.env.DATABASE_URL ?? "postgresql://x:x@x/x"), {
  schema,
});

type LegacyCategory = {
  uid: string;
  title: string;
  type: string;
  icon: string | null;
  color: number | null;
  position: number;
  isRemoved: number;
};

const defaultByUid = new Map(
  DEFAULT_CATEGORIES.filter((c) => c.legacyUid).map((c) => [c.legacyUid!, c]),
);

async function main() {
  // --- Accounts ---
  const legacyAccounts = sqlite
    .prepare(
      "SELECT uid, title, currencyCode, position FROM account WHERE isRemoved = 0",
    )
    .all() as {
    uid: string;
    title: string;
    currencyCode: string;
    position: number;
  }[];

  const accountIdByUid = new Map<string, string>();
  for (const a of legacyAccounts) {
    const name = accountName ?? a.title ?? "";
    if (DRY_RUN) {
      accountIdByUid.set(a.uid, `dry-${a.uid}`);
      console.log(
        `  account: ${a.uid} -> "${name || "Main"}" ${a.currencyCode}`,
      );
      continue;
    }

    // Resolve: named lookup when --account-name is given (separate account per
    // family member), otherwise match the legacy uid of the first import.
    let row = accountName
      ? await db.query.accounts.findFirst({
          where: (t, { ilike }) => ilike(t.name, accountName),
        })
      : await db.query.accounts.findFirst({
          where: (t, { eq }) => eq(t.legacyUid, a.uid),
        });

    if (!row) {
      await db
        .insert(schema.accounts)
        .values({
          name: name || "Main",
          currencyCode: a.currencyCode || "RSD",
          position: a.position ?? 0,
          legacyUid: accountName
            ? `${accountName.toLowerCase()}:${a.uid}`
            : a.uid,
        })
        .onConflictDoNothing({ target: schema.accounts.legacyUid });
      row = await db.query.accounts.findFirst({
        where: accountName
          ? (t, { ilike }) => ilike(t.name, accountName)
          : (t, { eq }) => eq(t.legacyUid, a.uid),
      });
    }
    if (row) accountIdByUid.set(a.uid, row.id);
  }
  console.log(`Accounts: ${accountIdByUid.size}`);

  // --- Categories ---
  const legacyCategories = sqlite
    .prepare(
      `SELECT uid, title, type, icon, color, position, isRemoved
       FROM category WHERE isRemoved = 0`,
    )
    .all() as LegacyCategory[];

  const categoryIdByUid = new Map<string, string>();
  for (const c of legacyCategories) {
    const fallback = defaultByUid.get(c.uid);
    const type = c.type === "Income" ? "income" : "expense";
    const name = c.title || fallback?.name || c.uid;
    if (DRY_RUN) {
      categoryIdByUid.set(c.uid, `dry-${c.uid}`);
      console.log(`  category: ${c.uid} -> "${name}" (${type})`);
      continue;
    }

    // Merge order: same legacy uid (shared defaults & re-runs), then same
    // name+type (same custom category named in two backups), else create.
    let row = await db.query.categories.findFirst({
      where: (t, { eq }) => eq(t.legacyUid, c.uid),
    });
    let merged = "uid";
    if (!row) {
      row = await db.query.categories.findFirst({
        where: (t, { and, eq, ilike }) =>
          and(ilike(t.name, name), eq(t.type, type)),
      });
      merged = "name";
    }
    if (!row) {
      await db
        .insert(schema.categories)
        .values({
          name,
          type,
          icon: c.icon || fallback?.icon || "other",
          color: androidColorToHex(c.color) ?? fallback?.color ?? null,
          position: c.position ?? 0,
          legacyUid: c.uid,
        })
        .onConflictDoNothing({ target: schema.categories.legacyUid });
      row = await db.query.categories.findFirst({
        where: (t, { eq }) => eq(t.legacyUid, c.uid),
      });
      merged = "new";
    }
    if (row) {
      categoryIdByUid.set(c.uid, row.id);
      if (merged === "name") console.log(`  merged "${name}" by name`);
      if (merged === "new") console.log(`  created "${name}"`);
    }
  }
  console.log(`Categories: ${categoryIdByUid.size}`);

  // --- Transaction -> category/account links ---
  const linkRows = sqlite
    .prepare(
      `SELECT entityUid, otherType, otherUid FROM sync_link
       WHERE entityType = 'Transaction' AND isRemoved = 0`,
    )
    .all() as { entityUid: string; otherType: string; otherUid: string }[];

  const txCategory = new Map<string, string>();
  const txAccount = new Map<string, string>();
  for (const l of linkRows) {
    if (l.otherType === "Category") txCategory.set(l.entityUid, l.otherUid);
    if (l.otherType === "Account") txAccount.set(l.entityUid, l.otherUid);
  }

  const defaultAccountId =
    accountIdByUid.get("main") ?? [...accountIdByUid.values()][0] ?? null;
  if (!defaultAccountId) {
    console.error("No account found in backup.");
    process.exit(1);
  }

  // --- Transactions ---
  const legacyTxs = sqlite
    .prepare(
      `SELECT uid, type, amountInAccountCurrency, amountInDefaultCurrency,
              accountCurrencyCode, date, comment, isRemoved
       FROM "transaction"`,
    )
    .all() as {
    uid: string;
    type: string;
    amountInAccountCurrency: number | null;
    amountInDefaultCurrency: number | null;
    accountCurrencyCode: string | null;
    date: string;
    comment: string | null;
    isRemoved: number;
  }[];

  let imported = 0;
  let skippedRemoved = 0;
  let skippedDuplicate = 0;
  let uncategorized = 0;

  for (const t of legacyTxs) {
    if (t.isRemoved === 1) {
      skippedRemoved++;
      continue;
    }
    const amount = t.amountInAccountCurrency ?? t.amountInDefaultCurrency ?? 0;
    const categoryUid = txCategory.get(t.uid);
    const categoryId = categoryUid
      ? (categoryIdByUid.get(categoryUid) ?? null)
      : null;
    if (!categoryId) uncategorized++;

    if (DRY_RUN) {
      imported++;
      continue;
    }
    const res = await db
      .insert(schema.transactions)
      .values({
        type: t.type === "Income" ? "income" : "expense",
        amountCents: Math.round(amount),
        currencyCode: t.accountCurrencyCode || "RSD",
        accountId: txAccount.get(t.uid)
          ? (accountIdByUid.get(txAccount.get(t.uid)!) ?? defaultAccountId)
          : defaultAccountId,
        categoryId,
        date: t.date,
        note: t.comment || null,
        legacyUid: t.uid,
      })
      .onConflictDoNothing({ target: schema.transactions.legacyUid })
      .returning({ id: schema.transactions.id });

    if (res.length > 0) imported++;
    else skippedDuplicate++;
  }

  console.log(
    `Transactions: ${imported} imported, ${skippedDuplicate} already existed, ` +
      `${skippedRemoved} skipped (deleted), ${uncategorized} uncategorized`,
  );

  const transfers = sqlite
    .prepare('SELECT COUNT(*) AS n FROM transfer WHERE isRemoved = 0')
    .get() as { n: number };
  if (transfers.n > 0) {
    console.log(
      `Note: ${transfers.n} transfers were not imported (not supported yet).`,
    );
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
