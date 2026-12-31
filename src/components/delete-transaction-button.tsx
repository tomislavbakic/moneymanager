"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteTransaction } from "@/lib/actions";

export function DeleteTransactionButton({ id }: { id: string }) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label="Delete transaction"
      onClick={() => {
        if (window.confirm("Delete this transaction?")) {
          start(() => deleteTransaction(id));
        }
      }}
      className="rounded-lg p-2 text-zinc-300 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50 dark:text-zinc-600 dark:hover:bg-red-950"
    >
      <Trash2 className="size-4" />
    </button>
  );
}
