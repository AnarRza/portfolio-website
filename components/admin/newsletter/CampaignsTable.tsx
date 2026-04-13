"use client";

import { FaCopy, FaPaperPlane, FaRegClock, FaTrash } from "react-icons/fa";

import type { CampaignAdminRow } from "@/lib/services/newsletter.service";

function statusBadge(s: CampaignAdminRow["status"]) {
  const map: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
    SCHEDULED: "bg-blue-100 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100",
    SENDING: "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100",
    SENT: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100",
    FAILED: "bg-red-100 text-red-900 dark:bg-red-950/50 dark:text-red-100",
  };
  return map[s] ?? "bg-gray-100";
}

export function CampaignsTable({
  rows,
  loading,
  onEdit,
  onDuplicate,
  onDelete,
  onSend,
}: {
  rows: CampaignAdminRow[];
  loading: boolean;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onSend: (id: string) => void;
}) {
  if (loading) {
    return (
      <div className="space-y-2 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />
        ))}
      </div>
    );
  }
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 py-16 text-center text-sm text-gray-600 dark:border-gray-600 dark:bg-gray-900/40 dark:text-gray-300">
        Hələ kampaniya yoxdur
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
          <tr>
            <th className="px-3 py-3">Mövzu (AZ)</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Alıcı</th>
            <th className="px-3 py-3">Göndərilən</th>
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
              <td className="px-3 py-2 font-medium text-gray-900 dark:text-white">{r.subjectAz}</td>
              <td className="px-3 py-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${statusBadge(
                    r.status,
                  )}`}
                >
                  {r.status === "SENDING" ? (
                    <span
                      className="inline-block h-2 w-2 animate-pulse rounded-full bg-current opacity-90 motion-reduce:animate-none motion-reduce:opacity-100"
                      aria-hidden
                    />
                  ) : null}
                  {r.status}
                  {r.status === "SCHEDULED" && r.scheduledAt ? (
                    <FaRegClock className="ml-1 inline h-3 w-3" title={r.scheduledAt} />
                  ) : null}
                </span>
              </td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">~{r.activeRecipients}</td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">{r.sentCount}</td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-300">
                {new Date(r.updatedAt).toLocaleString("az-AZ")}
              </td>
              <td className="px-3 py-2 text-right">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    className="rounded p-1 text-primary hover:bg-primary/10"
                    title="Redaktə"
                    onClick={() => onEdit(r.id)}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="rounded p-1 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                    title="Kopyala"
                    onClick={() => onDuplicate(r.id)}
                  >
                    <FaCopy className="h-3.5 w-3.5" />
                  </button>
                  {r.status === "DRAFT" || r.status === "SCHEDULED" ? (
                    <button
                      type="button"
                      className="rounded p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      title="Göndər"
                      onClick={() => onSend(r.id)}
                    >
                      <FaPaperPlane className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                  {r.status === "SCHEDULED" ? (
                    <button
                      type="button"
                      className="rounded px-1 text-xs text-amber-700 dark:text-amber-300"
                      title="Ləğv et"
                      onClick={async () => {
                        if (!confirm("Planı ləğv edək?")) return;
                        await fetch(`/api/admin/newsletter/campaigns/${r.id}/schedule`, {
                          method: "DELETE",
                          credentials: "include",
                        });
                        window.location.reload();
                      }}
                    >
                      Ləğv
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    title="Sil"
                    onClick={() => {
                      if (confirm("Kampaniya silinsin?")) onDelete(r.id);
                    }}
                  >
                    <FaTrash className="h-3.5 w-3.5" />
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
