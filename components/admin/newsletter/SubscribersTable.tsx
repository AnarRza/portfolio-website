"use client";

import { FaEnvelope, FaTrash } from "react-icons/fa";

import type { SubscriberAdminRow } from "@/lib/services/newsletter.service";

function badge(status: SubscriberAdminRow["status"]) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100",
    ACTIVE: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100",
    UNSUBSCRIBED: "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100",
    BOUNCED: "bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100",
  };
  return map[status] ?? "bg-gray-100 text-gray-800";
}

export function SubscribersTable({
  rows,
  loading,
  selected,
  onToggle,
  onToggleAll,
  onDelete,
  onStatus,
}: {
  rows: SubscriberAdminRow[];
  loading: boolean;
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (ids: string[]) => void;
  onDelete: (id: string) => void;
  onStatus: (id: string, status: SubscriberAdminRow["status"]) => void;
}) {
  if (loading) {
    return (
      <div className="space-y-2 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-10 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
          />
        ))}
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 py-16 text-center dark:border-gray-600 dark:bg-gray-900/40">
        <FaEnvelope className="mx-auto mb-3 h-10 w-10 text-gray-400" />
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Hələ heç bir abunəçi yoxdur
        </p>
      </div>
    );
  }
  const allIds = rows.map((r) => r.id);
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.has(id));
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
          <tr>
            <th className="px-3 py-3">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={() => onToggleAll(allIds)}
                aria-label="select all"
              />
            </th>
            <th className="px-3 py-3">Email</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Source</th>
            <th className="px-3 py-3">Tarix</th>
            <th className="px-3 py-3 text-right">Əməliyyat</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.id}
              className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-900/50"
            >
              <td className="px-3 py-2">
                <input
                  type="checkbox"
                  checked={selected.has(r.id)}
                  onChange={() => onToggle(r.id)}
                  aria-label={`select ${r.email}`}
                />
              </td>
              <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{r.email}</td>
              <td className="px-3 py-2">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${badge(
                    r.status,
                  )}`}
                >
                  {r.status === "PENDING" ? "Təsdiqlənmədi" : r.status}
                </span>
              </td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">{r.source ?? "—"}</td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">
                {new Date(r.createdAt).toLocaleString("az-AZ")}
              </td>
              <td className="px-3 py-2 text-right">
                <div className="flex justify-end gap-1">
                  {r.status === "PENDING" ? (
                    <button
                      type="button"
                      className="rounded px-2 py-1 text-xs text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                      onClick={() => onStatus(r.id, "ACTIVE")}
                    >
                      Aktivləşdir
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    title="Sil"
                    onClick={() => {
                      if (confirm(`${r.email} silinsin?`)) onDelete(r.id);
                    }}
                  >
                    <FaTrash />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
