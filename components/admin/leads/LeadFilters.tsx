/**
 * @file LeadFilters.tsx
 * @description Toolbar: debounced search, status, priority, date range, include-archived toggle.
 *
 * WHY: Keeps `LeadsClient` smaller and isolates controlled-input + debounce concerns.
 * HOW: Local state for text input + 300ms `setTimeout` debounce before calling `onChange` with full filter object.
 * ALTERNATIVES: URL query as single source of truth (rejected: would require `useRouter` churn for every keystroke).
 *
 * @dependencies react
 * @sideEffects timer debounce only
 */

"use client";

import { useEffect, useState } from "react";

import { LEAD_PRIORITIES, SUBMISSION_STATUSES } from "@/lib/validations/lead.schema";

export type LeadFilterState = {
  search: string;
  status: string;
  priority: string;
  from: string;
  to: string;
  includeArchived: boolean;
};

const STATUS_OPTIONS = ["", ...SUBMISSION_STATUSES] as const;

export function LeadFilters({
  value,
  onChange,
}: {
  value: LeadFilterState;
  onChange: (next: LeadFilterState) => void;
}) {
  const [searchInput, setSearchInput] = useState(value.search);

  useEffect(() => {
    setSearchInput(value.search);
  }, [value.search]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput !== value.search) {
        onChange({ ...value, search: searchInput });
      }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce target is searchInput only
  }, [searchInput]);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 lg:flex-row lg:flex-wrap lg:items-end">
      <label className="flex min-w-[200px] flex-1 flex-col gap-1 text-sm">
        <span className="text-gray-600 dark:text-gray-300">Search</span>
        <input
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Name, email, message…"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-gray-600 dark:text-gray-300">Status</span>
        <select
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          value={value.status}
          onChange={(e) => onChange({ ...value, status: e.target.value })}
        >
          <option value="">All</option>
          {STATUS_OPTIONS.filter(Boolean).map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-gray-600 dark:text-gray-300">Priority</span>
        <select
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          value={value.priority}
          onChange={(e) => onChange({ ...value, priority: e.target.value })}
        >
          <option value="">All</option>
          {LEAD_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-gray-600 dark:text-gray-300">From</span>
        <input
          type="date"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          value={value.from}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-gray-600 dark:text-gray-300">To</span>
        <input
          type="date"
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          value={value.to}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <input
          type="checkbox"
          checked={value.includeArchived}
          onChange={(e) =>
            onChange({ ...value, includeArchived: e.target.checked })
          }
        />
        Include archived
      </label>
    </div>
  );
}
