"use client";

import { useCallback, useEffect, useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";

type AuditRow = {
  id: string;
  adminId: string;
  action: string;
  target: string | null;
  before: unknown;
  after: unknown;
  ip: string | null;
  createdAt: string;
};

type ApiResponse = {
  rows: AuditRow[];
  total: number;
  page: number;
  pageSize: number;
};

function JsonDiff({ label, value }: { label: string; value: unknown }) {
  const [open, setOpen] = useState(false);
  if (value === null || value === undefined) return null;
  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-xs text-blue-500 underline hover:text-blue-700"
      >
        {open ? "Gizlət" : label}
      </button>
      {open && (
        <pre className="mt-1 max-h-48 overflow-auto rounded bg-gray-100 p-2 text-xs dark:bg-gray-900">
          {JSON.stringify(value, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function AuditLogPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [adminId, setAdminId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (action) params.set("action", action);
      if (adminId) params.set("adminId", adminId);
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await fetch(`/api/admin/audit-log?${params.toString()}`);
      if (res.ok) setData((await res.json()) as ApiResponse);
    } finally {
      setLoading(false);
    }
  }, [page, action, adminId, from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 1;

  const inputCls =
    "rounded border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white";

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Audit Log
        </h1>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow dark:bg-gray-800">
          <input
            className={inputCls}
            placeholder="Action (məs. blog.create)"
            value={action}
            onChange={(e) => { setAction(e.target.value); setPage(1); }}
          />
          <input
            className={inputCls}
            placeholder="Admin ID"
            value={adminId}
            onChange={(e) => { setAdminId(e.target.value); setPage(1); }}
          />
          <input
            type="date"
            className={inputCls}
            value={from}
            onChange={(e) => { setFrom(e.target.value); setPage(1); }}
          />
          <input
            type="date"
            className={inputCls}
            value={to}
            onChange={(e) => { setTo(e.target.value); setPage(1); }}
          />
          <button
            type="button"
            onClick={() => { setAction(""); setAdminId(""); setFrom(""); setTo(""); setPage(1); }}
            className="rounded border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            Sıfırla
          </button>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl bg-white shadow dark:bg-gray-800">
          {loading ? (
            <div className="flex h-40 items-center justify-center text-sm text-gray-500">
              Yüklənir...
            </div>
          ) : !data || data.rows.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-gray-500">
              Heç bir qeyd tapılmadı
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/50">
                <tr>
                  {["Tarix", "Admin", "Action", "Target", "IP", "Dəyişikliklər"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, i) => (
                  <tr
                    key={row.id}
                    className={`border-b border-gray-100 dark:border-gray-700 ${
                      i % 2 === 0 ? "" : "bg-gray-50/50 dark:bg-gray-900/20"
                    }`}
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">
                      {new Date(row.createdAt).toLocaleString("az-AZ")}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{row.adminId}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        {row.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
                      {row.target ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      {row.ip ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <JsonDiff label="Before" value={row.before} />
                      <JsonDiff label="After" value={row.after} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {data && totalPages > 1 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Cəmi {data.total} qeyd · Səhifə {data.page}/{totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border px-3 py-1 text-sm disabled:opacity-40"
              >
                ← Əvvəlki
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border px-3 py-1 text-sm disabled:opacity-40"
              >
                Növbəti →
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
