"use client";

type Props = { realtime: number; totalUnique: number; totalViews: number };

export function StatsOverview({ realtime, totalUnique, totalViews }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
        <p className="text-xs text-gray-500 uppercase">Son 24 saat (canlı)</p>
        <p className="text-2xl font-bold text-primary">{realtime}</p>
      </div>
      <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
        <p className="text-xs text-gray-500 uppercase">Unikal (aralıq)</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalUnique}</p>
      </div>
      <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
        <p className="text-xs text-gray-500 uppercase">Ümumi baxış</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalViews}</p>
      </div>
    </div>
  );
}
