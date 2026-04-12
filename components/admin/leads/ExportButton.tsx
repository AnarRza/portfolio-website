/**
 * @file ExportButton.tsx
 * @description Triggers CSV download using current list filters (same query string as table fetch).
 *
 * WHY: Marketing needs one-click filtered export without loading all rows into React state.
 * HOW: Opens `GET /api/admin/leads/export?...` with `credentials: "include"` then blob → object URL.
 * ALTERNATIVES: POST body with filter JSON (rejected: GET mirrors list query for shareable URLs).
 *
 * @dependencies react
 * @sideEffects browser download
 */

"use client";

import { useState } from "react";

import { useToast } from "@/components/ToastProvider";

export function ExportButton({ queryString }: { queryString: string }) {
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function run() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/leads/export?${queryString}`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Export failed");
      }
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") ?? "";
      const m = /filename="([^"]+)"/.exec(cd);
      const filename = m?.[1] ?? "leads.csv";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      toast("CSV downloaded", "success");
    } catch {
      toast("Export failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void run()}
      disabled={busy}
      className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-60 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
    >
      {busy ? "Preparing…" : "CSV export"}
    </button>
  );
}
