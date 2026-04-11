/**
 * @file TestimonialFilters.tsx
 * @description Secondary filters: explicit status + featured toggles for testimonial admin table.
 *
 * WHY: Stat cards set primary filter; this row offers precise combos without cluttering cards.
 * HOW: Controlled selects calling parent `onChange`.
 * ALTERNATIVES: Single mega-dropdown (rejected: worse discoverability).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

export function TestimonialFilters({
  status,
  featured,
  onStatus,
  onFeatured,
}: {
  status: "" | "PENDING" | "APPROVED" | "REJECTED";
  featured: "" | "true" | "false";
  onStatus: (v: "" | "PENDING" | "APPROVED" | "REJECTED") => void;
  onFeatured: (v: "" | "true" | "false") => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
          Status
        </label>
        <select
          value={status}
          onChange={(e) =>
            onStatus(e.target.value as "" | "PENDING" | "APPROVED" | "REJECTED")
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
        >
          <option value="">(stat kartından)</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
          Featured
        </label>
        <select
          value={featured}
          onChange={(e) =>
            onFeatured(e.target.value as "" | "true" | "false")
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
        >
          <option value="">—</option>
          <option value="true">true</option>
          <option value="false">false</option>
        </select>
      </div>
    </div>
  );
}
