// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: iron-session helpers + DB-backed `getSessionUser`.
// ⚡ iron-session options live in `iron-config.ts` so Edge middleware never imports Prisma.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { AdminRole, AdminUser } from "@prisma/client";
import { getIronSession } from "iron-session";

import {
  getAdminSessionCookieName,
  getIronSessionOptions,
  type AdminIronSessionData,
} from "@/lib/auth/iron-config";

export type { AdminIronSessionData } from "@/lib/auth/iron-config";
export { getAdminSessionCookieName, getIronSessionOptions } from "@/lib/auth/iron-config";

export type AdminSessionPayload = {
  adminId: string;
  role: AdminRole;
  username: string;
  loggedInAt: number;
  totpPending?: boolean;
  totpVerified?: boolean;
};

/**
 * Reads the sealed cookie and returns a payload when the cookie can be parsed.
 * Prefer `getSessionUser` for API authorization — it enforces `isActive` and role sync.
 */
export async function getSession(
  _request?: NextRequest,
): Promise<AdminSessionPayload | null> {
  const iron = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions(),
  );
  if (!iron.adminId || !iron.role || !iron.username) {
    return null;
  }
  return {
    adminId: iron.adminId,
    role: iron.role,
    username: iron.username,
    loggedInAt: iron.loggedInAt ?? Date.now(),
    totpPending: iron.totpPending,
    totpVerified: iron.totpVerified,
  };
}

export async function createSession(
  _response: unknown,
  data: AdminSessionPayload,
): Promise<void> {
  const session = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions(),
  );
  session.adminId = data.adminId;
  session.role = data.role;
  session.username = data.username;
  session.loggedInAt = data.loggedInAt;
  session.totpPending = data.totpPending ?? false;
  session.totpVerified = data.totpVerified ?? false;
  await session.save();
}

export async function destroySession(_response?: unknown): Promise<void> {
  const session = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions(),
  );
  session.destroy();
  await session.save();
}

/**
 * DB-backed staff identity: inactive users are logged out; role/username drift is resealed.
 */
export async function getSessionUser(): Promise<AdminUser | null> {
  const { prisma } = await import("@/lib/db/prisma");
  const iron = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions(),
  );
  if (!iron.adminId) return null;

  if (iron.totpPending === true) {
    return null;
  }

  const user =
    (await prisma.adminUser.findUnique({ where: { id: iron.adminId } })) ??
    (await prisma.adminUser.findUnique({
      where: { username: iron.adminId },
    }));

  if (!user || !user.isActive) {
    await destroySession();
    return null;
  }

  if (user.totpEnabled && iron.totpVerified !== true) {
    await destroySession();
    return null;
  }

  const needsReseal =
    iron.adminId !== user.id ||
    iron.role !== user.role ||
    iron.username !== user.username;

  if (needsReseal) {
    await createSession(null, {
      adminId: user.id,
      role: user.role,
      username: user.username,
      loggedInAt: iron.loggedInAt ?? Date.now(),
      totpPending: false,
      totpVerified: user.totpEnabled ? iron.totpVerified === true : false,
    });
  }

  return user;
}

/** Session slice for `/api/admin/login/2fa` while `totpPending` is true. */
export async function getTotpPendingPayload(): Promise<AdminSessionPayload | null> {
  const iron = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions(),
  );
  if (!iron.adminId || !iron.role || !iron.username || iron.totpPending !== true) {
    return null;
  }
  return {
    adminId: iron.adminId,
    role: iron.role,
    username: iron.username,
    loggedInAt: iron.loggedInAt ?? Date.now(),
    totpPending: true,
    totpVerified: false,
  };
}
