// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: One-line composition to guard Route Handlers instead of copy-pasting auth checks.
// ⚡ WHY THIS APPROACH: HOF wrapping preserves Next.js handler signatures (`request`, optional `context`).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { AdminRole } from "@prisma/client";
import { getIronSession } from "iron-session";

import {
  getIronSessionOptions,
  type AdminIronSessionData,
} from "@/lib/auth/iron-config";
import { timingSafeStringEqual } from "@/lib/auth/timing-safe";
import { env } from "@/lib/env";

export { requirePermission, requireRole } from "@/lib/auth/require-permission";

export type AdminRouteHandler = (
  request: NextRequest,
  ...args: unknown[]
) => Promise<Response>;

type AnyRouteHandler<TArgs extends unknown[]> = (
  request: NextRequest,
  ...args: TArgs
) => Promise<Response>;

const STAFF_ROLES: AdminRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"];

/**
 * Any authenticated browser session with a sealed staff payload (iron-session).
 * Prefer `requirePermission` for mutations — this does not hit Prisma (tests + cold paths stay fast).
 */
export function requireAdmin<TArgs extends unknown[]>(
  handler: AnyRouteHandler<TArgs>,
): AnyRouteHandler<TArgs> {
  return async (request, ...rest) => {
    const s = await getIronSession<AdminIronSessionData>(
      await cookies(),
      getIronSessionOptions(),
    );
    const ok =
      !!s.adminId &&
      !!s.username &&
      !!s.role &&
      STAFF_ROLES.includes(s.role as AdminRole);
    if (!ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (s.totpPending === true) {
      return NextResponse.json({ error: "Two-factor authentication required" }, { status: 401 });
    }
    return handler(request, ...rest);
  };
}

/**
 * @description Allows revalidation when either (a) a valid staff cookie is present OR (b) `x-revalidate-secret` matches.
 */
export function requireAdminOrRevalidateSecret<TArgs extends unknown[]>(
  handler: AnyRouteHandler<TArgs>,
): AnyRouteHandler<TArgs> {
  return async (request, ...rest) => {
    const s = await getIronSession<AdminIronSessionData>(
      await cookies(),
      getIronSessionOptions(),
    );
    const sessionOk =
      !!s.adminId &&
      !!s.username &&
      !!s.role &&
      STAFF_ROLES.includes(s.role as AdminRole);

    const header = request.headers.get("x-revalidate-secret") ?? "";
    const secretOk = timingSafeStringEqual(header, env.REVALIDATE_SECRET);

    if (!sessionOk && !secretOk) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return handler(request, ...rest);
  };
}
