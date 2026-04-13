/**
 * @file PendingInvites.tsx
 * @description Table of pending invite tokens with resend.
 */

"use client";

import type { AdminRole } from "@prisma/client";
import { useToast } from "@/components/ToastProvider";

import { RoleBadge } from "./RoleBadge";

export type PendingInviteRow = {
  id: string;
  email: string;
  role: AdminRole;
  createdAt: string;
  expiresAt: string;
};

export function PendingInvites({
  rows,
  onResent,
}: {
  rows: PendingInviteRow[];
  onResent: () => void;
}) {
  const { toast } = useToast();

  async function resend(id: string) {
    const res = await fetch(`/api/admin/team/invites/${id}/resend`, {
      method: "POST",
      credentials: "include",
    });
    const j = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast(j.error ?? "Göndərilmədi", "error");
      return;
    }
    toast("Yenidən göndərildi", "success");
    onResent();
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Gözləyən dəvətlər</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800/80">
            <tr>
              <th className="px-3 py-2 text-left">Email</th>
              <th className="px-3 py-2 text-left">Rol</th>
              <th className="px-3 py-2 text-left">Göndərilib</th>
              <th className="px-3 py-2 text-left">Bitmə</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const expired = new Date(r.expiresAt).getTime() < Date.now();
              return (
                <tr
                  key={r.id}
                  className={expired ? "opacity-50" : ""}
                >
                  <td className="px-3 py-2">{r.email}</td>
                  <td className="px-3 py-2">
                    <RoleBadge role={r.role} />
                  </td>
                  <td className="px-3 py-2 text-gray-600 dark:text-gray-400">
                    {new Date(r.createdAt).toLocaleString("az-AZ")}
                  </td>
                  <td className="px-3 py-2 text-gray-600 dark:text-gray-400">
                    {expired ? "Vaxtı bitib" : new Date(r.expiresAt).toLocaleString("az-AZ")}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      disabled={expired}
                      onClick={() => void resend(r.id)}
                      className="text-indigo-600 disabled:text-gray-400 dark:text-indigo-400"
                    >
                      Yenidən göndər
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
