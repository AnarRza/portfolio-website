/**
 * @file PriorityBadge.tsx
 * @description Visual priority indicator (low → urgent) with optional pulse for `urgent`.
 *
 * WHY: Aligns ops triage with color semantics used across admin (danger/warning/neutral).
 * HOW: Maps known strings to classes; `animate-pulse` only when urgent + motion not reduced.
 * ALTERNATIVES: Icon-only priority (rejected: text label improves a11y with color as enhancement).
 *
 * @dependencies react
 * @sideEffects reads `prefers-reduced-motion` on client
 */

"use client";

import { useEffect, useState } from "react";

const map: Record<string, string> = {
  low: "bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-100",
  medium:
    "bg-amber-400/25 text-amber-900 dark:text-amber-100 ring-1 ring-amber-500/30",
  high: "bg-orange-500/20 text-orange-900 dark:text-orange-100",
  urgent: "bg-red-600 text-white",
};

export function PriorityBadge({ priority }: { priority: string }) {
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const fn = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const cls = map[priority] ?? map.medium;
  const pulse =
    priority === "urgent" && !reduceMotion ? " animate-pulse" : "";

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${cls}${pulse}`}
    >
      {priority}
    </span>
  );
}
