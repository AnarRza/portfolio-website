/**
 * @file StarRatingInput.tsx
 * @description Clickable 1–5 star control with hover preview for admin testimonial forms.
 *
 * WHY: Keeps rating input consistent across create/edit and public submit.
 * HOW: Controlled `value` + `onChange`; keyboard focusable star buttons.
 * ALTERNATIVES: Native `<input type=range>` (rejected: poor UX for discrete stars).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

import { cn } from "@/lib/cn";

export function StarRatingInput({
  value,
  onChange,
  label = "Reytinq",
}: {
  value: number;
  onChange: (n: number) => void;
  label?: string;
}) {
  const v = Math.min(5, Math.max(1, Math.round(value) || 5));
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </p>
      <div className="flex gap-1" role="group" aria-label={label}>
        {Array.from({ length: 5 }).map((_, i) => {
          const n = i + 1;
          const active = n <= v;
          return (
            <button
              key={n}
              type="button"
              className={cn(
                "rounded p-1 text-2xl leading-none transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                active
                  ? "text-amber-500 dark:text-amber-400"
                  : "text-gray-300 hover:text-amber-300 dark:text-gray-600 dark:hover:text-amber-500/80",
              )}
              aria-pressed={active}
              onClick={() => onChange(n)}
            >
              ★
            </button>
          );
        })}
      </div>
    </div>
  );
}
