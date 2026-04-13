/**
 * @file lib/services/team.service.ts
 * @description Team management: invites, role changes, activation — SUPER_ADMIN workflows.
 *
 * WHY: Centralizes invariants (last SUPER_ADMIN) + audit + Resend.
 * HOW: Repositories + `logAction` + `sendEmail` + `renderTeamInviteEmail`.
 * ALTERNATIVES: Server Actions (rejected: project uses REST route handlers).
 *
 * @dependencies @/lib/repositories/*, @/lib/audit/log, @/lib/email, bcryptjs, zod schemas
 * @sideEffects Prisma writes, outbound email, audit log
 */

import bcrypt from "bcryptjs";
import type { AdminRole, AdminUser, InviteToken } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { renderTeamInviteEmail } from "@/lib/email/templates/team-invite";
import { sendEmail } from "@/lib/email";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import {
  inviteRepository,
  type InviteTokenWithInviter,
} from "@/lib/repositories/invite.repository";
import type { AcceptInviteInput, InviteMemberInput } from "@/lib/validations/team.schema";
import type { TeamFilterInput } from "@/lib/validations/team.schema";
import { getEnv } from "@/lib/env";

const INVITE_TTL_MS = 48 * 60 * 60 * 1000;

function roleLabel(role: AdminRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "SUPER_ADMIN";
    case "ADMIN":
      return "ADMIN";
    case "EDITOR":
      return "EDITOR";
    case "VIEWER":
      return "VIEWER";
    default:
      return role;
  }
}

function inviteAcceptUrl(token: string): string {
  const base = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return `${base}/az/auth/invite/${token}`;
}

async function getTeamMembers(filter: TeamFilterInput): Promise<AdminUser[]> {
  return adminUserRepository.findAll({
    search: filter.search,
    includeInactive: filter.includeInactive ?? true,
  });
}

async function getMemberById(id: string): Promise<AdminUser | null> {
  return adminUserRepository.findById(id);
}

async function inviteMember(
  input: InviteMemberInput,
  invitedBy: string,
  inviterDisplay: string,
  ip?: string,
): Promise<{ ok: true; invite: InviteToken } | { ok: false; message: string }> {
  const existing = await adminUserRepository.findByEmail(input.email);
  if (existing) {
    return { ok: false, message: "Bu email artıq komanda üzvünə bağlıdır" };
  }
  const pending = await inviteRepository.findPendingByEmail(input.email);
  if (pending.length > 0) {
    return {
      ok: false,
      message: "Bu ünvan üçün gözləyən dəvət artıq mövcuddur",
    };
  }

  const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
  const invite = await inviteRepository.create({
    email: input.email.toLowerCase(),
    role: input.role,
    expiresAt,
    inviter: { connect: { id: invitedBy } },
  });

  const url = inviteAcceptUrl(invite.token);
  const html = renderTeamInviteEmail({
    inviteUrl: url,
    roleLabel: roleLabel(input.role),
    inviterLabel: inviterDisplay,
  });

  await sendEmail({
    to: input.email,
    subject: "Admin panel dəvəti",
    html,
    tags: [{ name: "type", value: "team_invite" }],
  });

  logAction(
    invitedBy,
    AuditAction.TEAM_INVITE,
    invite.id,
    undefined,
    { email: input.email, role: input.role },
    ip,
  );

  return { ok: true, invite };
}

async function acceptInvite(
  token: string,
  body: AcceptInviteInput,
  ip?: string,
): Promise<
  | { ok: true; user: AdminUser }
  | { ok: false; code: "used" | "expired" | "invalid"; message: string }
> {
  const row = await inviteRepository.findByToken(token);
  if (!row) {
    return { ok: false, code: "invalid", message: "Dəvət tapılmadı" };
  }
  if (row.usedAt) {
    return { ok: false, code: "used", message: "Bu dəvət artıq istifadə olunub" };
  }
  if (row.expiresAt.getTime() < Date.now()) {
    return { ok: false, code: "expired", message: "Dəvətin müddəti bitib" };
  }

  const existing = await adminUserRepository.findByEmail(row.email);
  if (existing) {
    return { ok: false, code: "invalid", message: "Hesab artıq mövcuddur" };
  }

  const passwordHash = await bcrypt.hash(body.password, 10);
  const base = row.email.split("@")[0]?.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 24) || "user";
  let username = base;
  let n = 0;
  while (await adminUserRepository.findByUsername(username)) {
    n += 1;
    username = `${base}_${n}`;
  }

  const user = await adminUserRepository.create({
    username,
    passwordHash,
    role: row.role,
    email: row.email.toLowerCase(),
    displayName: body.displayName,
    isActive: true,
  });

  await inviteRepository.markUsed(row.id);

  logAction(
    user.id,
    AuditAction.TEAM_ACCEPT_INVITE,
    row.id,
    undefined,
    { email: row.email, role: row.role },
    ip,
  );

  return { ok: true, user };
}

async function updateMemberRole(
  id: string,
  role: AdminRole,
  actorId: string,
  ip?: string,
): Promise<{ ok: true; user: AdminUser } | { ok: false; message: string }> {
  if (id === actorId) {
    return { ok: false, message: "Öz rolunuzu buradan dəyişə bilməzsiniz" };
  }
  const target = await adminUserRepository.findById(id);
  if (!target) return { ok: false, message: "Üzv tapılmadı" };

  if (target.role === "SUPER_ADMIN" && role !== "SUPER_ADMIN") {
    const superCount = await adminUserRepository.countByRole("SUPER_ADMIN");
    if (superCount <= 1) {
      return {
        ok: false,
        message: "Son SUPER_ADMIN hesabının rolu aşağı salına bilməz",
      };
    }
  }

  const before = { role: target.role };
  const user = await adminUserRepository.updateRole(id, role);
  logAction(actorId, AuditAction.TEAM_ROLE_UPDATE, id, before, { role }, ip);
  return { ok: true, user };
}

async function deactivateMember(
  id: string,
  actorId: string,
  ip?: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (id === actorId) {
    return { ok: false, message: "Öz hesabınızı deaktiv edə bilməzsiniz" };
  }
  const target = await adminUserRepository.findById(id);
  if (!target) return { ok: false, message: "Üzv tapılmadı" };

  if (target.role === "SUPER_ADMIN" && target.isActive) {
    const count = await adminUserRepository.countByRole("SUPER_ADMIN");
    if (count <= 1) {
      return {
        ok: false,
        message: "Son aktiv SUPER_ADMIN deaktiv edilə bilməz",
      };
    }
  }

  await adminUserRepository.setActive(id, false);
  logAction(actorId, AuditAction.TEAM_DEACTIVATE, id, { isActive: true }, { isActive: false }, ip);
  return { ok: true };
}

async function reactivateMember(
  id: string,
  actorId: string,
  ip?: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const target = await adminUserRepository.findById(id);
  if (!target) return { ok: false, message: "Üzv tapılmadı" };
  await adminUserRepository.setActive(id, true);
  logAction(actorId, AuditAction.TEAM_REACTIVATE, id, { isActive: false }, { isActive: true }, ip);
  return { ok: true };
}

async function resendInvite(
  inviteId: string,
  actorId: string,
  inviterDisplay: string,
  ip?: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const prev = await inviteRepository.findById(inviteId);
  if (!prev || prev.usedAt) {
    return { ok: false, message: "Dəvət tapılmadı və ya artıq istifadə olunub" };
  }
  if (prev.expiresAt.getTime() < Date.now()) {
    return { ok: false, message: "Dəvətin müddəti bitib — yenisini yaradın" };
  }

  await inviteRepository.deleteById(inviteId);
  const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
  const invite = await inviteRepository.create({
    email: prev.email,
    role: prev.role,
    expiresAt,
    inviter: { connect: { id: prev.invitedBy } },
  });

  const html = renderTeamInviteEmail({
    inviteUrl: inviteAcceptUrl(invite.token),
    roleLabel: roleLabel(prev.role),
    inviterLabel: inviterDisplay,
  });

  await sendEmail({
    to: prev.email,
    subject: "Admin panel dəvəti (yenidən)",
    html,
    tags: [{ name: "type", value: "team_invite_resend" }],
  });

  logAction(actorId, AuditAction.TEAM_INVITE_RESEND, invite.id, { prevId: inviteId }, undefined, ip);
  return { ok: true };
}

async function inspectInviteToken(token: string): Promise<
  | { found: false }
  | {
      found: true;
      valid: boolean;
      email: string;
      role: AdminRole;
      expired: boolean;
      used: boolean;
      inviterName: string;
    }
> {
  const row: InviteTokenWithInviter | null =
    await inviteRepository.findByToken(token);
  if (!row) return { found: false };
  const used = !!row.usedAt;
  const expired = row.expiresAt.getTime() < Date.now();
  const inviterName =
    row.inviter.displayName?.trim() || row.inviter.username;
  return {
    found: true,
    valid: !used && !expired,
    email: row.email,
    role: row.role,
    expired,
    used,
    inviterName,
  };
}

export const teamService = {
  getTeamMembers,
  getMemberById,
  inviteMember,
  acceptInvite,
  updateMemberRole,
  deactivateMember,
  reactivateMember,
  resendInvite,
  inspectInviteToken,
};
