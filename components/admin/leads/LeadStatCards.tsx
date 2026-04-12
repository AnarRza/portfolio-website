/**
 * @file LeadStatCards.tsx
 * @description Four dashboard tiles: total / new / replied / this week — click applies list filter hints.
 *
 * WHY: Mirrors marketing KPI mental model; clicking a card is faster than opening filter dropdowns.
 * HOW: Parent passes counts + `onPick` with a partial filter key; cards are keyboard-focusable buttons.
 * ALTERNATIVES: Recharts sparkline (rejected: user asked counters + click-to-filter only).
 *
 * @dependencies react
 * @sideEffects none (callback to parent)
 */

"use client";

import type { LeadStatsDto } from "@/lib/services/contact.service";

export type StatFilterKey = "all" | "new" | "replied" | "week";

export function LeadStatCards({
  stats,
  active,
  onPick,
}: {
  stats: LeadStatsDto;
  active: StatFilterKey;
  onPick: (k: StatFilterKey) => void;
}) {
  const cards: {
    key: StatFilterKey;
    label: string;
    value: number;
    accent: string;
  }[] = [
    {
      key: "all",
      label: "Total",
      value: stats.total,
      accent: "from-slate-600 to-slate-800",
    },
    {
      key: "new",
      label: "New",
      value: stats.new,
      accent: "from-blue-600 to-indigo-700",
    },
    {
      key: "replied",
      label: "Replied",
      value: stats.replied,
      accent: "from-emerald-600 to-teal-700",
    },
    {
      key: "week",
      label: "This week",
      value: stats.thisWeek,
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
          }`}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {c.label}
          </p>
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
