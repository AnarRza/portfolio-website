"use client";

type Stats = {
  total: number;
  active: number;
  pending: number;
  unsubscribed: number;
  bounced: number;
  thisMonth: number;
};

export function SubscriberStatCards({ stats }: { stats: Stats }) {
  const cards: { label: string; value: number; tone: string }[] = [
    { label: "Ümumi", value: stats.total, tone: "bg-slate-100 dark:bg-slate-800" },
    { label: "Aktiv", value: stats.active, tone: "bg-emerald-50 dark:bg-emerald-950/40" },
    { label: "Gözləyir", value: stats.pending, tone: "bg-amber-50 dark:bg-amber-950/40" },
    { label: "Bu ay", value: stats.thisMonth, tone: "bg-indigo-50 dark:bg-indigo-950/40" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-xl border border-gray-200 p-4 shadow-sm dark:border-gray-700 ${c.tone}`}
        >
          <p className="text-xs font-medium text-gray-600 dark:text-gray-300">{c.label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
