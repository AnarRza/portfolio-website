/**
 * @file LeadsTable.tsx
 * @description Responsive lead grid: desktop table + mobile stacked cards; sortable headers + selection.
 *
 * WHY: CRM must stay usable on phones without horizontal scroll torture.
 * HOW: `md:table` layout vs `md:hidden` card list; checkbox column uses controlled `Set` in parent.
 * ALTERNATIVES: `react-virtual` (rejected: default page size 20 fits viewport without virtualization).
 *
 * @dependencies react, @/lib/services/contact.service types
 * @sideEffects none (callbacks only)
 */

"use client";

import type { LeadAdminDto } from "@/lib/services/contact.service";

import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";

type SortKey = "createdAt" | "updatedAt" | "name" | "priority";
type SortDir = "asc" | "desc";

export function LeadsTable({
  rows,
  selected,
  sortBy,
  sortDir,
  onSort,
  onToggle,
  onToggleAll,
  onOpen,
}: {
  rows: LeadAdminDto[];
  selected: Set<string>;
  sortBy: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  onOpen: (id: string) => void;
}) {
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  function SortBtn({ k, label }: { k: SortKey; label: string }) {
    const active = sortBy === k;
    return (
      <button
        type="button"
        className="inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-primary dark:text-gray-200"
        onClick={() => onSort(k)}
      >
        {label}
        {active ? (sortDir === "asc" ? "↑" : "↓") : ""}
      </button>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-600">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
          Hələ heç bir müraciət yoxdur
        </p>
        <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
          Yeni leadlər contact formu göndərildikdə burada görünəcək.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 md:block">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900/40">
            <tr>
              <th className="px-3 py-3 text-left">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onToggleAll(e.target.checked)}
                  aria-label="Select all on page"
                />
              </th>
              <th className="px-3 py-3 text-left text-xs uppercase tracking-wide text-gray-500">
                <SortBtn k="name" label="Name / Email" />
              </th>
              <th className="px-3 py-3 text-left text-xs uppercase tracking-wide text-gray-500">
                Subject
              </th>
              <th className="px-3 py-3 text-left text-xs uppercase tracking-wide text-gray-500">
                Status
              </th>
              <th className="px-3 py-3 text-left text-xs uppercase tracking-wide text-gray-500">
                <SortBtn k="priority" label="Priority" />
              </th>
              <th className="px-3 py-3 text-left text-xs uppercase tracking-wide text-gray-500">
                <SortBtn k="createdAt" label="Date" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer hover:bg-gray-50/80 dark:hover:bg-gray-900/30"
                onClick={() => onOpen(row.id)}
              >
                <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={() => onToggle(row.id)}
                    aria-label={`Select ${row.name}`}
                  />
                </td>
                <td className="px-3 py-3">
                  <div
                    className={
                      row.isUnread
                        ? "font-semibold text-gray-900 dark:text-white"
                        : "text-gray-800 dark:text-gray-100"
                    }
                  >
                    <div className="flex items-center gap-2">
                      {row.isUnread ? (
                        <span
                          className="inline-block h-2 w-2 shrink-0 rounded-full bg-blue-500"
                          aria-hidden
                        />
                      ) : null}
                      {row.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {row.email}
                    </div>
                  </div>
                </td>
                <td className="max-w-xs truncate px-3 py-3 text-sm text-gray-700 dark:text-gray-200">
                  {row.subject}
                </td>
                <td className="px-3 py-3">
                  <StatusBadge status={row.status} />
                </td>
                <td className="px-3 py-3">
                  <PriorityBadge priority={row.priority} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600 dark:text-gray-300">
                  {new Date(row.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => onOpen(row.id)}
            className="w-full rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p
                  className={
                    row.isUnread
                      ? "font-semibold text-gray-900 dark:text-white"
                      : "text-gray-800 dark:text-gray-100"
                  }
                >
                  {row.name}
                </p>
                <p className="text-sm text-gray-500">{row.email}</p>
              </div>
              <input
                type="checkbox"
                checked={selected.has(row.id)}
                onChange={(e) => {
                  e.stopPropagation();
                  onToggle(row.id);
                }}
                aria-label={`Select ${row.name}`}
              />
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">
              {row.subject}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusBadge status={row.status} />
              <PriorityBadge priority={row.priority} />
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
