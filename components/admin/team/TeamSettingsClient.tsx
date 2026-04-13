/**
 * @file TeamSettingsClient.tsx
 * @description Client shell for /admin/settings/team (list + invites + modal).
 */

"use client";

import { useCallback, useEffect, useState } from "react";

import { InviteMemberModal } from "./InviteMemberModal";
import { PendingInvites, type PendingInviteRow } from "./PendingInvites";
import { TeamMembersTable, type TeamMemberRow } from "./TeamMembersTable";

export function TeamSettingsClient({ actorId }: { actorId: string }) {
  const [members, setMembers] = useState<TeamMemberRow[]>([]);
  const [invites, setInvites] = useState<PendingInviteRow[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);

  const load = useCallback(async () => {
    const [mRes, iRes] = await Promise.all([
      fetch("/api/admin/team?includeInactive=true", { credentials: "include" }),
      fetch("/api/admin/team/invites", { credentials: "include" }),
    ]);
    if (mRes.ok) {
      const j = (await mRes.json()) as { data: TeamMemberRow[] };
      setMembers(
        j.data.map((row) => ({
          ...row,
          lastLoginAt: row.lastLoginAt
            ? typeof row.lastLoginAt === "string"
              ? row.lastLoginAt
              : new Date(row.lastLoginAt as unknown as Date).toISOString()
            : null,
        })),
      );
    }
    if (iRes.ok) {
      const j2 = (await iRes.json()) as {
        data: Array<{
          id: string;
          email: string;
          role: TeamMemberRow["role"];
          createdAt: string | Date;
          expiresAt: string | Date;
        }>;
      };
      setInvites(
        j2.data.map((r) => ({
          id: r.id,
          email: r.email,
          role: r.role,
          createdAt:
            typeof r.createdAt === "string"
              ? r.createdAt
              : new Date(r.createdAt).toISOString(),
          expiresAt:
            typeof r.expiresAt === "string"
              ? r.expiresAt
              : new Date(r.expiresAt).toISOString(),
        })),
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Komanda</h1>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Dəvət et
        </button>
      </div>
      <div className="mt-6">
        <TeamMembersTable rows={members} actorId={actorId} onChanged={load} />
      </div>
      <PendingInvites rows={invites} onResent={load} />
      <InviteMemberModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onDone={load}
      />
    </div>
  );
}
