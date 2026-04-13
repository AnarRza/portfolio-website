/**
 * @file ConsentLogTable.tsx
 * @description Paginated consent log grid (no raw IP; DB stores hash only).
 *
 * WHY: Admin visibility into consent choices without exposing visitor IPs.
 * HOW: Client fetch with `page`/`limit`; CSV export from the currently loaded page set.
 * ALTERNATIVES: Server-side CSV stream (rejected: client export matches existing admin UX).
 *
 * @dependencies react
 * @sideEffects fetch to `/api/admin/gdpr/logs`
 */

"use client";

import { useCallback, useEffect, useState } from "react";

import type { ConsentLog } from "@prisma/client";

type Props = {
  refreshKey?: number;
};

function toCsv(rows: ConsentLog[]): string {
  const header = ["createdAt", "locale", "necessary", "analytics", "marketing"];
  const lines = rows.map((r) =>
    [
      r.createdAt.toISOString(),
      r.locale ?? "",
      String(r.necessary),
      String(r.analytics),
      String(r.marketing),
    ].join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

export default function ConsentLogTable({ refreshKey = 0 }: Props) {
  const [rows, setRows] = useState<ConsentLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const limit = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
      const res = await fetch(`/api/admin/gdpr/logs?${qs.toString()}`, {
        credentials: "include",
      });
      if (!res.ok) {
        setRows([]);
        setTotal(0);
        return;
      }
      const j = (await res.json()) as { data: ConsentLog[]; total: number };
      setRows(
        j.data.map((r) => ({
          ...r,
          createdAt: new Date(r.createdAt),
        })),
      );
      setTotal(j.total);
    } catch {
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const exportCsv = useCallback(() => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `consent-logs-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [page, rows]);

  const maxPage = Math.max(1, Math.ceil(total / limit));

  if (loading && rows.length === 0) {
    return (
      <div className="space-y-2 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        <div className="h-10 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
        <div className="h-10 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
        <div className="h-10 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
      </div>
    );
  }

  if (!loading && rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-600 dark:text-gray-400">
        Hələ consent qeydi yoxdur.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
          Consent qeydləri ({total})
        </p>
        <button type="button" onClick={exportCsv} className="btn-secondary text-sm">
          CSV export
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3">Tarix</th>
              <th className="px-4 py-3">Locale</th>
              <th className="px-4 py-3">Zəruri</th>
              <th className="px-4 py-3">Analitika</th>
              <th className="px-4 py-3">Marketinq</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((r) => (
              <tr key={r.id} className="text-gray-800 dark:text-gray-100">
                <td className="px-4 py-2 font-mono text-xs">
                  {r.createdAt.toLocaleString("az-AZ")}
                </td>
                <td className="px-4 py-2">{r.locale ?? "—"}</td>
                <td className="px-4 py-2">{r.necessary ? "✓" : "—"}</td>
                <td className="px-4 py-2">{r.analytics ? "✓" : "—"}</td>
                <td className="px-4 py-2">{r.marketing ? "✓" : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-4 py-3 text-sm dark:border-gray-700">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="rounded-lg border border-gray-200 px-3 py-1 disabled:opacity-40 dark:border-gray-700"
        >
          Əvvəl
        </button>
        <span className="text-gray-600 dark:text-gray-300">
          Səhifə {page} / {maxPage}
        </span>
        <button
          type="button"
          disabled={page >= maxPage}
          onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
          className="rounded-lg border border-gray-200 px-3 py-1 disabled:opacity-40 dark:border-gray-700"
        >
          Sonra
        </button>
      </div>
    </div>
  );
}
