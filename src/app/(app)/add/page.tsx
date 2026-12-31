import { Suspense } from "react";
import { getAccounts, getCategories } from "@/lib/data";
import { AddTransactionForm } from "@/components/add-transaction-form";
import { SeedDefaults } from "@/components/seed-defaults";

export default function AddPage() {
  return (
    <Suspense fallback={<div className="px-4 pt-6 text-sm text-zinc-400">Loading…</div>}>
      <AddForm />
    </Suspense>
  );
}

async function AddForm() {
  const [accs, cats] = await Promise.all([getAccounts(), getCategories()]);

  if (accs.length === 0) {
    return (
      <div className="px-4 pt-10 text-center">
        <h1 className="text-lg font-semibold">No accounts yet</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Create a default account and category set, or import your backup.
        </p>
        <SeedDefaults />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="text-lg font-semibold">Add transaction</h1>
      <AddTransactionForm
        accounts={accs.map((a) => ({
          id: a.id,
          name: a.name,
          currencyCode: a.currencyCode,
        }))}
        categories={cats.map((c) => ({
          id: c.id,
          name: c.name,
          type: c.type,
          icon: c.icon,
          color: c.color,
        }))}
      />
    </div>
  );
}
