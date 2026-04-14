/**
 * @file UploadProgress.tsx
 * @description Per-file upload row: filename label + percent fill bar (reduced-motion aware).
 *
 * WHY: Multi-file drag/drop needs clear per-item progress without blocking the whole grid.
 * HOW: Controlled `percent` (0–100) drives a `div` width; `useReducedMotion` shortens transitions.
 * ALTERNATIVES: Circular per-file spinners (rejected: spec asks bar + %).
 *
 * @dependencies framer-motion, react
 * @sideEffects none
 */

"use client";

import { useReducedMotion } from "framer-motion";

export function UploadProgress({
  name,
  percent,
  error,
}: {
  name: string;
  percent: number;
  error?: string | null;
}) {
  const reduce = useReducedMotion();
  const w = Math.max(0, Math.min(100, percent));
  return (
    <div className="rounded-lg border border-border bg-background p-2 text-left">
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span className="truncate font-medium text-foreground">{name}</span>
        <span>{Math.round(w)}%</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div
          className={error ? "h-full rounded-full bg-red-500" : "h-full rounded-full bg-primary"}
          style={{
            width: `${w}%`,
            transition: reduce ? undefined : "width 0.2s ease-out",
          }}
        />
      </div>
      {error ? (
        <p className="mt-1 whitespace-pre-line text-xs text-red-600">{error}</p>
      ) : null}
    </div>
  );
}
