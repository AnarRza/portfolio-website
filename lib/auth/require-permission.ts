/**
 * @file lib/auth/require-permission.ts
 * @description Route HOFs: `requirePermission`, `requireRole` (DB-backed via `getSessionUser`).
 *
 * WHY: API routes need consistent 401/403 + active-user checks beyond the sealed cookie.
 * HOW: `getSessionUser` syncs cookie with Prisma; wrappers return JSON errors before the handler runs.
 * ALTERNATIVES: NextAuth callbacks (rejected: stack already uses iron-session).
 *
 * @dependencies next/server, @/lib/auth/permissions, @/lib/auth/session
 * @sideEffects none in this module (session side effects live in `getSessionUser`)
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { AdminRole } from "@prisma/client";

import {
  hasPermission,
  type Action,
  type Resource,
} from "@/lib/auth/permissions";
import { getSessionUser } from "@/lib/auth/session";

type AnyRouteHandler<TArgs extends unknown[]> = (
  request: NextRequest,
  ...args: TArgs
) => Promise<Response>;

export { getSessionUser } from "@/lib/auth/session";

export function requirePermission<TArgs extends unknown[]>(
  resource: Resource,
  action: Action,
): (handler: AnyRouteHandler<TArgs>) => AnyRouteHandler<TArgs> {
  return (handler: AnyRouteHandler<TArgs>): AnyRouteHandler<TArgs> => {
    return async (request, ...rest) => {
      const user = await getSessionUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (!hasPermission(user.role, resource, action)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return handler(request, ...rest);
    };
  };
}

export function requireRole<TArgs extends unknown[]>(
  ...allowed: AdminRole[]
): (handler: AnyRouteHandler<TArgs>) => AnyRouteHandler<TArgs> {
  const set = new Set<AdminRole>(allowed);
  return (handler: AnyRouteHandler<TArgs>): AnyRouteHandler<TArgs> => {
    return async (request, ...rest) => {
      const user = await getSessionUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      if (!set.has(user.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return handler(request, ...rest);
    };
  };
}
