/**
 * @file MemberActions.tsx
 * @description Row actions: role change, activate/deactivate (SUPER_ADMIN self-row disabled).
 */

"use client";

import type { AdminRole } from "@prisma/client";
import { useState } from "react";
import { useToast } from "@/components/ToastProvider";

export function MemberActions({
  memberId,
  actorId,
  currentRole,
  isActive,
  onChanged,
}: {
  memberId: string;
  actorId: string;
  currentRole: AdminRole;
  isActive: boolean;
  onChanged: () => void;
}) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const disabled = memberId === actorId;

  async function patch(body: object) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/team/${memberId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast(j.error ?? "Əməliyyat alınmadı", "error");
        return;
      }
      toast("Yeniləndi", "success");
      onChanged();
    } catch {
      toast("Şəbəkə xətası", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        disabled={disabled || busy}
        defaultValue={currentRole}
        onChange={(e) =>
          void patch({ role: e.target.value as AdminRole })
        }
        className="rounded border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-600 dark:bg-gray-900"
      >
        {(["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"] as const).map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={disabled || busy}
        onClick={() => void patch({ isActive: !isActive })}
        className="rounded bg-gray-200 px-2 py-1 text-xs font-medium text-gray-800 hover:bg-gray-300 disabled:opacity-50 dark:bg-gray-700 dark:text-gray-100"
      >
        {isActive ? "Deaktiv et" : "Aktivləşdir"}
      </button>
    </div>
  );
}
