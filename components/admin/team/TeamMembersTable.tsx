/**
 * @file TeamMembersTable.tsx
 * @description Staff list table with status dots and actions.
 */

"use client";

import type { AdminRole } from "@prisma/client";

import { MemberActions } from "./MemberActions";
import { RoleBadge } from "./RoleBadge";

export type TeamMemberRow = {
  id: string;
  username: string;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
};

export function TeamMembersTable({
  rows,
  actorId,
  onChanged,
}: {
  rows: TeamMemberRow[];
  actorId: string;
  onChanged: () => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800/80">
          <tr>
            <th className="px-3 py-2 text-left">Avatar</th>
            <th className="px-3 py-2 text-left">Ad</th>
            <th className="px-3 py-2 text-left">Email</th>
            <th className="px-3 py-2 text-left">Rol</th>
            <th className="px-3 py-2 text-left">Status</th>
            <th className="px-3 py-2 text-left">Son giriş</th>
            <th className="px-3 py-2 text-left">Əməliyyat</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => (
            <tr
              key={m.id}
              className={
                m.isActive ? "" : "bg-gray-50/80 text-gray-500 dark:bg-gray-900/40"
              }
            >
              <td className="px-3 py-2">
                {m.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs dark:bg-gray-700">
                    {(m.displayName ?? m.username).slice(0, 1).toUpperCase()}
                  </div>
                )}
              </td>
              <td className="px-3 py-2 font-medium">
                {m.displayName ?? m.username}
              </td>
              <td className="px-3 py-2">{m.email ?? "—"}</td>
              <td className="px-3 py-2">
                <RoleBadge role={m.role} />
              </td>
              <td className="px-3 py-2">
                <span className="inline-flex items-center gap-1">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      m.isActive ? "bg-emerald-500" : "bg-red-500"
                    }`}
                  />
                  {m.isActive ? "Aktiv" : "Deaktiv"}
                </span>
              </td>
              <td className="px-3 py-2 text-gray-600 dark:text-gray-400">
                {m.lastLoginAt
                  ? new Date(m.lastLoginAt).toLocaleString("az-AZ")
                  : "—"}
              </td>
              <td className="px-3 py-2">
                <MemberActions
                  memberId={m.id}
                  actorId={actorId}
                  currentRole={m.role}
                  isActive={m.isActive}
                  onChanged={onChanged}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
