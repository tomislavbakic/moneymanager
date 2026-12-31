import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  PERIODS,
  periodLabel,
  shiftPeriod,
  type Period,
} from "@/lib/format";

export function PeriodNav({
  period,
  at,
  basePath,
}: {
  period: Period;
  at: string;
  basePath: string;
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-zinc-200 p-1 dark:bg-zinc-800">
        {PERIODS.map((p) => (
          <Link
            key={p.value}
            href={`${basePath}?period=${p.value}&at=${at}`}
            className={`rounded-lg py-1.5 text-center text-sm font-semibold transition ${
              period === p.value
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-100"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <Link
          href={`${basePath}?period=${period}&at=${shiftPeriod(period, at, -1)}`}
          className="rounded-full p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          aria-label="Previous"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-lg font-semibold">{periodLabel(period, at)}</h1>
        <Link
          href={`${basePath}?period=${period}&at=${shiftPeriod(period, at, 1)}`}
          className="rounded-full p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          aria-label="Next"
        >
          <ChevronRight className="size-5" />
        </Link>
      </div>
    </div>
  );
}
