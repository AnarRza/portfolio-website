/**
 * @file StatusBadge.tsx
 * @description Color-coded pill for `SubmissionStatus` in the leads CRM table and slide-over.
 *
 * WHY: Operators scan pipelines faster with consistent chroma + border cues than raw enum strings.
 * HOW: `switch(status)` → Tailwind utility classes; left border accent on `NEW` for “inbox” affordance.
 * ALTERNATIVES: Single `variant` prop from a design-token map (rejected: explicit switch keeps tree-shaking obvious).
 *
 * @dependencies react, @prisma/client SubmissionStatus (as string union at call sites)
 * @sideEffects none
 */

import type { SubmissionStatus } from "@prisma/client";

const styles: Record<
  SubmissionStatus,
  string
> = {
  NEW:
    "border-l-4 border-l-blue-500 bg-blue-500/10 text-blue-800 dark:text-blue-200",
  READ: "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
  REPLIED:
    "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500/30",
  ARCHIVED:
    "bg-slate-100 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400 opacity-90",
  SPAM: "bg-red-500/15 text-red-800 dark:text-red-200",
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}
