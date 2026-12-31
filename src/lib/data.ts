import "server-only";
import { and, desc, eq, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import { accounts, categories, transactions } from "@/db/schema";

export type TransactionWithCategory = {
  id: string;
  type: "expense" | "income";
  amountCents: number;
  currencyCode: string;
  date: string;
  note: string | null;
  categoryId: string | null;
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
};

export async function getTransactions(
  start: string,
  endExclusive: string,
): Promise<TransactionWithCategory[]> {
  const rows = await db
    .select({
      id: transactions.id,
      type: transactions.type,
      amountCents: transactions.amountCents,
      currencyCode: transactions.currencyCode,
      date: transactions.date,
      note: transactions.note,
      categoryId: categories.id,
      categoryName: categories.name,
      categoryIcon: categories.icon,
      categoryColor: categories.color,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        gte(transactions.date, start),
        lt(transactions.date, endExclusive),
      ),
    )
    .orderBy(desc(transactions.date), desc(transactions.createdAt));

  return rows;
}

export async function getAccounts() {
  return db
    .select()
    .from(accounts)
    .where(eq(accounts.isArchived, false))
    .orderBy(accounts.position);
}

export async function getCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isArchived, false))
    .orderBy(categories.position);
}
