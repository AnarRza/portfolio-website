

"use client";

import type { ConsentStatsDto } from "@/lib/services/gdpr.service";

type Props = {
  stats: ConsentStatsDto | null;
  loading: boolean;
};

function pct(n: number): string {
  return `${Math.round(n * 1000) / 10}%`;
}

export default function ConsentStatCards({ stats, loading }: Props) {
  if (loading || !stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
          />
        ))}
      </div>
    );
  }

  const cards: { label: string; value: string; hint?: string }[] = [
    { label: "Ümumi", value: String(stats.total) },
    { label: "Hamısını qəbul", value: String(stats.allAccepted) },
    { label: "Yalnız zəruri", value: String(stats.necessaryOnly) },
    {
      label: "Fərdi seçim",
      value: String(stats.custom),
      hint: `Analitika: ${pct(stats.analyticsRate)} · Marketinq: ${pct(stats.marketingRate)}`,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {c.label}
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{c.value}</p>
          {c.hint ? (
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{c.hint}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
