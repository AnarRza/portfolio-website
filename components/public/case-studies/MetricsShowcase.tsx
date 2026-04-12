/**
 * @file MetricsShowcase.tsx
 * @description Animated metric grid for public case study detail (respects reduced motion).
 *
 * WHY: Highlights quantitative outcomes with brand styling.
 * HOW: CSS grid + optional `motion-safe` transitions; numbers render as static when reduced motion.
 * ALTERNATIVES: CountUp library (rejected: dependency + prefers-reduced-motion handling).
 *
 * @dependencies @prisma/client (type-only for metric shape)
 * @sideEffects none
 */

"use client";

import type { CaseStudyMetric } from "@prisma/client";

import { cn } from "@/lib/cn";

type Props = {
  metrics: CaseStudyMetric[];
  labelFor: (m: CaseStudyMetric) => string;
};

export function MetricsShowcase({ metrics, labelFor }: Props) {
  if (!metrics.length) return null;

  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
        "rounded-2xl bg-[var(--ds-color-accent)]/10 p-6 dark:bg-[var(--ds-color-accent)]/15",
        "dark:shadow-[0_0_40px_rgba(59,130,246,0.12)]",
      )}
    >
      {metrics.map((m) => (
        <div key={m.id} className="text-center">
          <div className="text-3xl font-bold tabular-nums text-[var(--color-primary)] motion-safe:transition-transform motion-safe:duration-500 dark:text-white sm:text-4xl">
            {m.value}
            {m.suffix ? (
              <span className="text-xl text-[var(--ds-color-accent)]">
                {m.suffix}
              </span>
            ) : null}
          </div>
          <div className="mt-2 text-sm font-medium text-muted">
            {labelFor(m)}
          </div>
        </div>
      ))}
    </div>
  );
}
