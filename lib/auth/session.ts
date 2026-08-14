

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
