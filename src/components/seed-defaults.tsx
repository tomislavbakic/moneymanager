"use client";

import { useTransition } from "react";
import { ensureDefaultData } from "@/lib/actions";

export function SeedDefaults() {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => ensureDefaultData())}
      className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
    >
      {pending ? "Creating…" : "Create default account & categories"}
    </button>
  );
}
