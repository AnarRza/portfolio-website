/**
 * @file TestimonialsTable.tsx
 * @description Admin testimonial grid: status-colored rows, sortable headers, per-row actions.
 *
 * WHY: Central surface for moderation + edits; mirrors leads table responsiveness patterns.
 * HOW: Desktop `table` + stacked cards on small screens; truncation for long `textAz`.
 * ALTERNATIVES: Virtualized grid (rejected: default page size fits viewport).
 *
 * @dependencies react, @/lib/services/testimonial.service types
 * @sideEffects none (callbacks only)
 */

"use client";

import type { TestimonialAdminRow } from "@/lib/services/testimonial.service";

import { FeaturedToggle } from "./FeaturedToggle";
import { StatusActions } from "./StatusActions";

type SortKey = "createdAt" | "rating" | "status" | "sortOrder";
type SortDir = "asc" | "desc";

function rowShell(status: string): string {
  if (status === "PENDING") {
    return "border-l-4 border-amber-400 bg-amber-50/40 dark:bg-amber-950/20";
  }
  if (status === "APPROVED") {
    return "border-l-4 border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/15";
  }
  return "border-l-4 border-gray-300 opacity-60 dark:border-gray-600";
}

export function TestimonialsTable({
  rows,
  loading,
  sortBy,
  sortDir,
  onSort,
  rowBusyId,
  onApprove,
  onReject,
  onToggleFeatured,
  onEdit,
  onDelete,
  emptyLabel,
}: {
  rows: TestimonialAdminRow[];
  loading: boolean;
  sortBy: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  rowBusyId: string | null;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onToggleFeatured: (id: string) => void;
  onEdit: (row: TestimonialAdminRow) => void;
  onDelete: (id: string) => void;
  emptyLabel: string;
}) {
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

  if (loading) {
    return (
      <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-14 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-900"
          />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-600">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
          {emptyLabel}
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
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Avatar
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Ad / şirkət
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                <SortBtn k="rating" label="Reytinq" />
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Mətn
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                <SortBtn k="status" label="Status" />
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                Featured
              </th>
              <th className="px-3 py-3 text-left text-xs font-semibold uppercase text-gray-500">
                <SortBtn k="createdAt" label="Tarix" />
              </th>
              <th className="px-3 py-3 text-right text-xs font-semibold uppercase text-gray-500">
                Əməliyyat
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {rows.map((r) => {
              const busy = rowBusyId === r.id;
              const preview =
                r.textAz.length > 120 ? `${r.textAz.slice(0, 117)}…` : r.textAz;
              return (
                <tr
                  key={r.id}
                  className={`${rowShell(r.status)} ${r.status === "REJECTED" ? "opacity-60" : ""}`}
                >
                  <td className="px-3 py-3">
                    {r.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.avatarUrl}
                        alt=""
                        className="size-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex size-10 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
                        {(r.nameAz || "?").charAt(0)}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      {r.status === "PENDING" ? (
                        <span
                          className="inline-block size-2 shrink-0 animate-pulse rounded-full bg-amber-500"
                          aria-hidden
                        />
                      ) : null}
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {r.nameAz}
                        </div>
                        <div className="text-xs text-gray-500">
                          {r.companyAz ?? "—"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm">{r.rating}</td>
                  <td className="max-w-xs px-3 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {preview}
                  </td>
                  <td className="px-3 py-3 text-xs font-semibold">{r.status}</td>
                  <td className="px-3 py-3">
                    <FeaturedToggle
                      featured={r.featured}
                      disabled={r.status !== "APPROVED"}
                      busy={busy}
                      onToggle={() => onToggleFeatured(r.id)}
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-xs text-gray-500">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="space-y-2 px-3 py-3 text-right">
                    <StatusActions
                      status={r.status}
                      busy={busy}
                      onApprove={() => onApprove(r.id)}
                      onReject={() => onReject(r.id)}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        className="rounded border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
                        onClick={() => onEdit(r)}
                      >
                        Redaktə
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 dark:border-red-800 dark:text-red-300"
                        onClick={() => onDelete(r.id)}
                      >
                        Sil
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {rows.map((r) => {
          const busy = rowBusyId === r.id;
          return (
            <div
              key={r.id}
              className={`rounded-xl border border-gray-200 p-4 dark:border-gray-700 ${rowShell(r.status)}`}
            >
              <div className="flex gap-3">
                {r.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.avatarUrl}
                    alt=""
                    className="size-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-12 items-center justify-center rounded-full bg-primary/20 text-lg font-bold text-primary">
                    {(r.nameAz || "?").charAt(0)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{r.nameAz}</div>
                  <div className="text-xs text-gray-500">{r.companyAz ?? "—"}</div>
                  <div className="mt-1 text-xs">
                    {r.status} · ★{r.rating}
                  </div>
                </div>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">
                {r.textAz}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusActions
                  status={r.status}
                  busy={busy}
                  onApprove={() => onApprove(r.id)}
                  onReject={() => onReject(r.id)}
                />
                <FeaturedToggle
                  featured={r.featured}
                  disabled={r.status !== "APPROVED"}
                  busy={busy}
                  onToggle={() => onToggleFeatured(r.id)}
                />
                <button
                  type="button"
                  disabled={busy}
                  className="rounded border px-2 py-1 text-xs"
                  onClick={() => onEdit(r)}
                >
                  Redaktə
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded border border-red-300 px-2 py-1 text-xs text-red-700"
                  onClick={() => onDelete(r.id)}
                >
                  Sil
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
