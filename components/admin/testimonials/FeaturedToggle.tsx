/**
 * @file FeaturedToggle.tsx
 * @description Featured flag control for testimonials (home surface visibility when APPROVED).
 *
 * WHY: Small reusable control in table + form contexts.
 * HOW: Calls parent `onToggle` — network + toast handled upstream.
 * ALTERNATIVES: Native checkbox with PATCH debounce in parent only (rejected: need disabled/loading UX).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

export function FeaturedToggle({
  featured,
  disabled,
  busy,
  onToggle,
}: {
  featured: boolean;
  disabled?: boolean;
  busy?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={onToggle}
      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
        featured
          ? "bg-amber-500 text-white hover:bg-amber-600"
          : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
      } disabled:opacity-50`}
    >
      {featured ? "Öne çıxan" : "Öne çıxarma"}
    </button>
  );
}
