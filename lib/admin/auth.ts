
import type { AdminRole } from "@prisma/client";
import type { NextRequest } from "next/server";

import {
  destroySession,
  getSession as getIronAdminSession,
} from "@/lib/auth/session";

const STAFF_ROLES: AdminRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"];

export async function verifyAdmin(_request?: NextRequest): Promise<boolean> {
  const s = await getIronAdminSession(_request);
  return !!(
    s?.adminId &&
    s.username &&
    s.role &&
    STAFF_ROLES.includes(s.role as AdminRole)
  );
}


export async function getSession(): Promise<{ authenticated: boolean }> {
  const s = await getIronAdminSession();
  return { authenticated: !!s };
}


export async function logout(): Promise<void> {
  await destroySession();
}
