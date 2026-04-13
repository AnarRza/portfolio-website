/**
 * @file InviteMemberModal.tsx
 * @description Modal to invite a new staff member by email + role.
 */

"use client";

import type { AdminRole } from "@prisma/client";
import { useState } from "react";
import { useToast } from "@/components/ToastProvider";

import { RoleSelector } from "./RoleSelector";

export function InviteMemberModal({
  open,
  onClose,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("EDITOR");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function submit() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, role }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast(j.error ?? "Dəvət göndərilmədi", "error");
        return;
      }
      toast("Dəvət göndərildi", "success");
      setEmail("");
      onDone();
      onClose();
    } catch {
      toast("Şəbəkə xətası", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Yeni üzv dəvət et</h2>
        <label className="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-900"
          />
        </label>
        <div className="mt-4">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Rol</p>
          <div className="mt-2">
            <RoleSelector value={role} onChange={setRole} />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Ləğv et
          </button>
          <button
            type="button"
            disabled={loading || !email.trim()}
            onClick={() => void submit()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Dəvət et
          </button>
        </div>
      </div>
    </div>
  );
}
