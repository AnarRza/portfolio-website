/**
 * @file BulkActionBar.tsx
 * @description Sticky bulk toolbar when ≥1 row selected (archive / mark read / delete with confirm).
 *
 * WHY: Reduces accidental destructive clicks vs per-row menus alone.
 * HOW: `AnimatePresence` + `motion.div` slide-down; delete opens `window.confirm` gate.
 * ALTERNATIVES: Headless modal component (rejected: `confirm` matches existing admin simplicity).
 *
 * @dependencies framer-motion, react
 * @sideEffects POST `/api/admin/leads/bulk`, user confirm dialog
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function BulkActionBar({
  count,
  onArchive,
  onMarkRead,
  onDelete,
}: {
  count: number;
  onArchive: () => Promise<void>;
  onMarkRead: () => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {count > 0 ? (
        <motion.div
          initial={reduceMotion ? false : { y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? undefined : { y: -16, opacity: 0 }}
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 dark:border-primary/40 dark:bg-primary/20"
        >
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {count} lead{count === 1 ? "" : "s"} selected
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow dark:bg-gray-800 dark:text-gray-100"
              onClick={() => void onMarkRead()}
            >
              Mark read
            </button>
            <button
              type="button"
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white shadow"
              onClick={() => void onArchive()}
            >
              Archive
            </button>
            <button
              type="button"
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white shadow"
              onClick={() => {
                if (
                  typeof window !== "undefined" &&
                  window.confirm(
                    "Permanently delete selected leads? This cannot be undone.",
                  )
                ) {
                  void onDelete();
                }
              }}
            >
              Delete
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
