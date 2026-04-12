"use client";

import { FaTrash, FaUserTimes } from "react-icons/fa";

export function SubscriberBulkBar({
  count,
  onUnsubscribe,
  onDelete,
}: {
  count: number;
  onUnsubscribe: () => void;
  onDelete: () => void;
}) {
  if (count === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-900/50 dark:bg-amber-950/30">
      <span className="font-medium text-amber-900 dark:text-amber-100">{count} seçilib</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onUnsubscribe}
          className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
        >
          <FaUserTimes /> Unsubscribe
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
        >
          <FaTrash /> Sil
        </button>
      </div>
    </div>
  );
}
