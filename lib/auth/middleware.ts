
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
  ...args: any[]
) => Promise<any>;

type AnyRouteHandler<TArgs extends any[]> = (
  request: NextRequest,
  ...args: TArgs
) => Promise<any>;

const STAFF_ROLES: AdminRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"];


export function requireAdmin<TArgs extends any[]>(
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


export function requireAdminOrRevalidateSecret<TArgs extends any[]>(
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
