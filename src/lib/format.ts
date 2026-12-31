export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export type Period = "day" | "week" | "month" | "year";

export const PERIODS: { value: Period; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

function toDateStr(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function todayStr(): string {
  const now = new Date();
  return toDateStr(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return toDateStr(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function weekStart(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(dateStr, -((dow + 6) % 7)); // back to Monday
}

export function periodRange(
  period: Period,
  at: string,
): { start: string; end: string } {
  if (period === "day") return { start: at, end: addDays(at, 1) };
  if (period === "week") {
    const start = weekStart(at);
    return { start, end: addDays(start, 7) };
  }
  if (period === "month") {
    const ym = at.slice(0, 7);
    return { start: `${ym}-01`, end: `${shiftMonth(ym, 1)}-01` };
  }
  const y = Number(at.slice(0, 4));
  return { start: `${y}-01-01`, end: `${y + 1}-01-01` };
}

export function shiftPeriod(period: Period, at: string, delta: number): string {
  const { start } = periodRange(period, at);
  if (period === "day") return addDays(start, delta);
  if (period === "week") return addDays(start, delta * 7);
  if (period === "month") return `${shiftMonth(start.slice(0, 7), delta)}-01`;
  return `${Number(start.slice(0, 4)) + delta}-01-01`;
}

function shortDay(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export function periodLabel(period: Period, at: string): string {
  const { start, end } = periodRange(period, at);
  if (period === "day") return formatDate(start);
  if (period === "week")
    return `${shortDay(start)} – ${shortDay(addDays(end, -1))}`;
  if (period === "month") return formatMonth(start.slice(0, 7));
  return start.slice(0, 4);
}
