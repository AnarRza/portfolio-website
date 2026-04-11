/**
 * @file TestimonialStatCards.tsx
 * @description Dashboard tiles: total / pending / approved / featured with click-to-filter.
 *
 * WHY: Mirrors CRM mental model; pending highlight when backlog exists.
 * HOW: Parent maps `active` to query `status` / `featured` filters.
 * ALTERNATIVES: Sparklines (rejected: not requested).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

export type TestimonialStatFilter =
  | "all"
  | "pending"
  | "approved"
  | "featured";

export function TestimonialStatCards({
  total,
  pending,
  approved,
  featured,
  active,
  onPick,
}: {
  total: number;
  pending: number;
  approved: number;
  featured: number;
  active: TestimonialStatFilter;
  onPick: (k: TestimonialStatFilter) => void;
}) {
  const cards: {
    key: TestimonialStatFilter;
    label: string;
    value: number;
    accent: string;
    warn?: boolean;
  }[] = [
    {
      key: "all",
      label: "Ümumi",
      value: total,
      accent: "from-slate-600 to-slate-800",
    },
    {
      key: "pending",
      label: "Gözləyən",
      value: pending,
      accent: "from-amber-500 to-orange-600",
      warn: pending > 0,
    },
    {
      key: "approved",
      label: "Təsdiqlənmiş",
      value: approved,
      accent: "from-emerald-600 to-teal-700",
    },
    {
      key: "featured",
      label: "Öne çıxan",
      value: featured,
      accent: "from-violet-600 to-purple-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => onPick(c.key)}
          className={`rounded-xl border p-4 text-left shadow-sm transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-gray-700 ${
            active === c.key
              ? "border-primary ring-1 ring-primary/40"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
          } ${c.warn && c.key === "pending" ? "ring-2 ring-amber-400/60" : ""}`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {c.label}
            </p>
            {c.warn && c.key === "pending" ? (
              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                {pending}
              </span>
            ) : null}
          </div>
          <p
            className={`mt-2 bg-gradient-to-r bg-clip-text text-3xl font-bold text-transparent ${c.accent}`}
          >
            {c.value}
          </p>
        </button>
      ))}
    </div>
  );
}
