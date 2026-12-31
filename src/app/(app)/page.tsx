import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getMonthTransactions } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import {
  currentMonth,
  formatDate,
  formatMoney,
  formatMonth,
  shiftMonth,
} from "@/lib/format";
import { categoryIcon } from "@/lib/icons";
import { SeedDefaults } from "@/components/seed-defaults";

export default function DashboardPage({
  searchParams,
}: PageProps<"/">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = params.month;
  let month: string;
  if (typeof raw === "string" && /^\d{4}-\d{2}$/.test(raw)) {
    month = raw;
  } else {
    await io();
    month = currentMonth();
  }

  const user = await getCurrentUser();
  const txs = await getMonthTransactions(month);

  const expenses = txs
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amountCents, 0);
  const income = txs
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amountCents, 0);
  const currency = txs[0]?.currencyCode ?? "RSD";

  const byCategory = new Map<
    string,
    { name: string; icon: string | null; color: string | null; total: number }
  >();
  for (const t of txs) {
    if (t.type !== "expense") continue;
    const key = t.categoryId ?? "uncategorized";
    const entry = byCategory.get(key) ?? {
      name: t.categoryName ?? "Uncategorized",
      icon: t.categoryIcon,
      color: t.categoryColor,
      total: 0,
    };
    entry.total += t.amountCents;
    byCategory.set(key, entry);
  }
  const breakdown = [...byCategory.values()].sort((a, b) => b.total - a.total);
  const maxTotal = breakdown[0]?.total ?? 1;
  const recent = txs.slice(0, 8);

  return (
    <div className="px-4 pt-6">
      <header className="flex items-center justify-between">
        <Link
          href={`/?month=${shiftMonth(month, -1)}`}
          className="rounded-full p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-lg font-semibold">{formatMonth(month)}</h1>
        <Link
          href={`/?month=${shiftMonth(month, 1)}`}
          className="rounded-full p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          aria-label="Next month"
        >
          <ChevronRight className="size-5" />
        </Link>
      </header>

      <p className="mt-1 text-center text-xs text-zinc-400">
        Signed in as {user.name}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Spent
          </p>
          <p className="mt-1 text-xl font-bold text-red-500">
            −{formatMoney(expenses, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Income
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-600">
            +{formatMoney(income, currency)}
          </p>
        </div>
      </div>

      {txs.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center shadow-sm dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No transactions this month.
          </p>
          <SeedDefaults />
        </div>
      )}

      {breakdown.length > 0 && (
        <section className="mt-6">
          <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            By category
          </h2>
          <div className="mt-2 space-y-1 rounded-2xl bg-white p-3 shadow-sm dark:bg-zinc-900">
            {breakdown.map((c) => {
              const Icon = categoryIcon(c.icon);
              return (
                <div key={c.name} className="flex items-center gap-3 py-1.5">
                  <span
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: c.color ?? "#64748b" }}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p className="text-sm font-semibold tabular-nums">
                        {formatMoney(c.total, currency)}
                      </p>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.round((c.total / maxTotal) * 100)}%`,
                          backgroundColor: c.color ?? "#64748b",
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="mt-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
              Recent
            </h2>
            <Link
              href={`/transactions?month=${month}`}
              className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              See all
            </Link>
          </div>
          <div className="mt-2 divide-y divide-zinc-100 rounded-2xl bg-white px-3 shadow-sm dark:divide-zinc-800 dark:bg-zinc-900">
            {recent.map((t) => {
              const Icon = categoryIcon(t.categoryIcon);
              return (
                <div key={t.id} className="flex items-center gap-3 py-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: t.categoryColor ?? "#64748b" }}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {t.categoryName ?? "Uncategorized"}
                    </p>
                    {t.note && (
                      <p className="truncate text-xs text-zinc-400">{t.note}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        t.type === "income"
                          ? "text-emerald-600"
                          : "text-zinc-800 dark:text-zinc-100"
                      }`}
                    >
                      {t.type === "income" ? "+" : "−"}
                      {formatMoney(t.amountCents, t.currencyCode)}
                    </p>
                    <p className="text-xs text-zinc-400">{formatDate(t.date)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse px-4 pt-6">
      <div className="mx-auto h-6 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-20 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-20 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="mt-6 h-64 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
