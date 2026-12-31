"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { createTransaction } from "@/lib/actions";
import { categoryIcon } from "@/lib/icons";

type Account = { id: string; name: string; currencyCode: string };
type Category = {
  id: string;
  name: string;
  type: "expense" | "income";
  icon: string | null;
  color: string | null;
};

function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-emerald-600 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
    >
      {pending ? "Saving…" : "Save"}
    </button>
  );
}

export function AddTransactionForm({
  accounts,
  categories,
}: {
  accounts: Account[];
  categories: Category[];
}) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [categoryId, setCategoryId] = useState<string>("");
  const [accountId, setAccountId] = useState(accounts[0].id);

  const visible = categories.filter((c) => c.type === type);

  return (
    <form action={createTransaction} className="mt-4 space-y-5">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="categoryId" value={categoryId} />
      <input type="hidden" name="accountId" value={accountId} />

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-200 p-1 dark:bg-zinc-800">
        {(["expense", "income"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setType(t);
              setCategoryId("");
            }}
            className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
              type === t
                ? t === "expense"
                  ? "bg-white text-red-500 shadow-sm dark:bg-zinc-900"
                  : "bg-white text-emerald-600 shadow-sm dark:bg-zinc-900"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Amount
        </label>
        <input
          name="amount"
          type="text"
          inputMode="decimal"
          required
          autoFocus
          placeholder="0"
          className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-3 text-2xl font-bold tabular-nums shadow-sm outline-none ring-emerald-500 placeholder:text-zinc-300 focus:ring-2 dark:bg-zinc-900 dark:placeholder:text-zinc-600"
        />
      </div>

      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Category
        </label>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {visible.map((c) => {
            const Icon = categoryIcon(c.icon);
            const selected = categoryId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryId(selected ? "" : c.id)}
                className={`flex flex-col items-center gap-1 rounded-xl p-2 text-center transition ${
                  selected
                    ? "bg-emerald-50 ring-2 ring-emerald-500 dark:bg-emerald-950"
                    : "bg-white shadow-sm dark:bg-zinc-900"
                }`}
              >
                <span
                  className="flex size-9 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: c.color ?? "#64748b" }}
                >
                  <Icon className="size-4.5" />
                </span>
                <span className="w-full truncate text-[11px] leading-tight text-zinc-600 dark:text-zinc-300">
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Date
          </label>
          <input
            name="date"
            type="date"
            required
            defaultValue={todayLocal()}
            className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2.5 text-sm shadow-sm outline-none ring-emerald-500 focus:ring-2 dark:bg-zinc-900"
          />
        </div>
        {accounts.length > 1 && (
          <div>
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Account
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-2.5 text-sm shadow-sm outline-none ring-emerald-500 focus:ring-2 dark:bg-zinc-900"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Note <span className="font-normal">(optional)</span>
        </label>
        <input
          name="note"
          type="text"
          placeholder="e.g. Maxi, fuel, birthday…"
          className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-2.5 text-sm shadow-sm outline-none ring-emerald-500 placeholder:text-zinc-300 focus:ring-2 dark:bg-zinc-900 dark:placeholder:text-zinc-600"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
