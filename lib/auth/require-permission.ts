

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { AdminRole } from "@prisma/client";

import {
  hasPermission,
  type Action,
  type Resource,
} from "@/lib/auth/permissions";
import { getSessionUser } from "@/lib/auth/session";

type AnyRouteHandler<TArgs extends any[]> = (
  request: NextRequest,
  ...args: TArgs
) => Promise<any>;

export { getSessionUser } from "@/lib/auth/session";

export function requirePermission<TArgs extends any[]>(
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

export function requireRole<TArgs extends any[]>(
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
