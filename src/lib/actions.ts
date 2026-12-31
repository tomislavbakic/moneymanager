"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { eq } from "drizzle-orm";
import { auth } from "./auth";
import { db } from "@/db";
import { accounts, categories, transactions } from "@/db/schema";
import { DEFAULT_CATEGORIES } from "./defaults";

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  return session.user;
}

export async function createTransaction(formData: FormData) {
  const user = await requireUser();

  const type = formData.get("type") === "income" ? "income" : "expense";
  const rawAmount = String(formData.get("amount") ?? "").replace(",", ".");
  const amount = Number.parseFloat(rawAmount);
  const accountId = String(formData.get("accountId") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "") || null;
  const date = String(formData.get("date") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid amount");
  }
  if (!accountId || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Invalid input");
  }

  const account = await db.query.accounts.findFirst({
    where: (a, { eq }) => eq(a.id, accountId),
  });
  if (!account) throw new Error("Account not found");

  await db.insert(transactions).values({
    type,
    amountCents: Math.round(amount * 100),
    currencyCode: account.currencyCode,
    accountId,
    categoryId,
    date,
    note,
    createdById: user.id,
  });

  redirect("/");
}

export async function deleteTransaction(id: string) {
  await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid id");
  await db.delete(transactions).where(eq(transactions.id, id));
  refresh();
}

export async function ensureDefaultData() {
  await requireUser();

  const existing = await db.query.accounts.findFirst();
  let accountId = existing?.id;
  if (!accountId) {
    const [acc] = await db
      .insert(accounts)
      .values({ name: "Main", currencyCode: "RSD", icon: "coin" })
      .returning({ id: accounts.id });
    accountId = acc.id;
  }

  const existingCategories = await db.query.categories.findMany();
  if (existingCategories.length === 0) {
    await db.insert(categories).values(
      DEFAULT_CATEGORIES.map((c, i) => ({ ...c, position: i })),
    );
  }

  refresh();
}
