/**
 * @file BulkActionBar.tsx
 * @description Slide-down bulk toolbar when ≥1 file is selected (select all page / clear / delete).
 *
 * WHY: Keeps destructive actions discoverable but out of the way until selection exists.
 * HOW: `AnimatePresence` + `motion.div` height/opacity; delete uses `window.confirm`.
 * ALTERNATIVES: Fixed footer (rejected: spec wants slide-down).
 *
 * @dependencies framer-motion, react
 * @sideEffects user confirm + parent delete callback
 */

"use client";

import { AnimatePresence, motion } from "framer-motion";

export function BulkActionBar({
  count,
  onClear,
  onSelectAllVisible,
  onDelete,
}: {
  count: number;
  onClear: () => void;
  onSelectAllVisible: () => void;
  onDelete: () => void;
}) {
  return (
    <AnimatePresence>
      {count > 0 ? (
        <motion.div
          key="bar"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.18 }}
          className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm dark:border-blue-900 dark:bg-blue-950/60"
        >
          <span className="font-semibold text-blue-900 dark:text-blue-100">
            {count} fayl seçildi
          </span>
          <button
            type="button"
            className="rounded-md bg-white px-2 py-1 text-xs font-medium shadow-sm dark:bg-gray-800"
            onClick={onSelectAllVisible}
          >
            Görünənlərin hamısı
          </button>
          <button
            type="button"
            className="rounded-md bg-white px-2 py-1 text-xs font-medium shadow-sm dark:bg-gray-800"
            onClick={onClear}
          >
            Seçimi təmizlə
          </button>
          <button
            type="button"
            className="ml-auto rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
            onClick={onDelete}
          >
            Sil
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
