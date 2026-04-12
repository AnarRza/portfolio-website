/**
 * @file MediaStatBar.tsx
 * @description Compact 40px-ish stats row: file count, total storage, uploads this month.
 *
 * WHY: Gives admins immediate library health without opening filters.
 * HOW: Props from server initial fetch + client refresh after mutations.
 * ALTERNATIVES: Inline charts (rejected: spec wants compact bar).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

import type { MediaStatsPayload } from "@/lib/types/media";

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function MediaStatBar({ stats }: { stats: MediaStatsPayload }) {
  return (
    <div className="flex h-10 items-stretch divide-x divide-gray-200 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-sm dark:divide-gray-700 dark:border-gray-700 dark:bg-gray-800/80">
      <div className="flex flex-1 items-center px-3 font-medium text-gray-800 dark:text-gray-100">
        <span className="text-muted mr-2 font-normal">Fayllar:</span>
        {stats.totalCount}
      </div>
      <div className="flex flex-1 items-center px-3 font-medium text-gray-800 dark:text-gray-100">
        <span className="text-muted mr-2 font-normal">Ölçü:</span>
        {formatBytes(stats.totalSize)}
      </div>
      <div className="flex flex-1 items-center px-3 font-medium text-gray-800 dark:text-gray-100">
        <span className="text-muted mr-2 font-normal">Bu ay:</span>
        {stats.thisMonth}
      </div>
    </div>
  );
}
