import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  date,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  currencyCode: text("currency_code").notNull().default("RSD"),
  icon: text("icon"),
  color: text("color"),
  position: integer("position").notNull().default(0),
  isArchived: boolean("is_archived").notNull().default(false),
  legacyUid: text("legacy_uid").unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  type: text("type", { enum: ["expense", "income"] }).notNull(),
  icon: text("icon"),
  color: text("color"),
  position: integer("position").notNull().default(0),
  isArchived: boolean("is_archived").notNull().default(false),
  legacyUid: text("legacy_uid").unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type", { enum: ["expense", "income"] }).notNull(),
    amountCents: integer("amount_cents").notNull(),
    currencyCode: text("currency_code").notNull().default("RSD"),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accounts.id),
    categoryId: uuid("category_id").references(() => categories.id),
    date: date("date", { mode: "string" }).notNull(),
    note: text("note"),
    createdById: text("created_by_id").references(() => user.id),
    legacyUid: text("legacy_uid"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("transactions_date_idx").on(t.date),
    index("transactions_account_idx").on(t.accountId),
    index("transactions_category_idx").on(t.categoryId),
    uniqueIndex("transactions_legacy_uid_idx").on(t.legacyUid),
  ],
);
