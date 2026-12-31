import { Suspense } from "react";
import { io } from "next/cache";
import { getTransactions } from "@/lib/data";
import {
  formatDate,
  formatMoney,
  periodRange,
  todayStr,
  type Period,
  PERIODS,
} from "@/lib/format";
import { categoryIcon } from "@/lib/icons";
import { PeriodNav } from "@/components/period-nav";
import { DeleteTransactionButton } from "@/components/delete-transaction-button";

export default function TransactionsPage({
  searchParams,
}: PageProps<"/transactions">) {
  return (
    <Suspense
      fallback={<div className="px-4 pt-6 text-sm text-zinc-400">Loading…</div>}
    >
      <TransactionList searchParams={searchParams} />
    </Suspense>
  );
}

async function TransactionList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const period: Period = PERIODS.some((p) => p.value === params.period)
    ? (params.period as Period)
    : "month";
  let at: string;
  if (typeof params.at === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.at)) {
    at = params.at;
  } else {
    await io();
    at = todayStr();
  }

  const { start, end } = periodRange(period, at);
  const txs = await getTransactions(start, end);

  const byDay = new Map<string, typeof txs>();
  for (const t of txs) {
    const list = byDay.get(t.date) ?? [];
    list.push(t);
    byDay.set(t.date, list);
  }

  return (
    <div className="px-4 pt-6">
      <PeriodNav period={period} at={at} basePath="/transactions" />

      {txs.length === 0 && (
        <p className="mt-10 text-center text-sm text-zinc-400">
          No transactions in this period.
        </p>
      )}

      {[...byDay.entries()].map(([day, list]) => (
        <section key={day} className="mt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            {formatDate(day)}
          </h2>
          <div className="mt-1.5 divide-y divide-zinc-100 rounded-2xl bg-white px-3 shadow-sm dark:divide-zinc-800 dark:bg-zinc-900">
            {list.map((t) => {
              const Icon = categoryIcon(t.categoryIcon);
              return (
                <div key={t.id} className="group flex items-center gap-3 py-3">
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
                  <DeleteTransactionButton id={t.id} />
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
