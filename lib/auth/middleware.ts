// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: One-line composition to guard Route Handlers instead of copy-pasting `if (!session) return 401` in dozens of files.
// ⚡ WHY THIS APPROACH: Higher-order function wrapping preserves Next.js handler signatures (`request`, optional `context`).
// 🔄 ALTERNATIVES: Next.js middleware.ts matcher for `/api/admin/*` (rejected: harder to mix public GET + protected POST in same file); RBAC library (rejected: overkill for two roles).
// ⚠️  TRADEOFFS: Wrappers must forward `context` correctly for dynamic routes — we use rest args to stay compatible.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";
import {
  getIronSessionOptions,
  type AdminIronSessionData,
  type AdminRole,
} from "@/lib/auth/session";
import { timingSafeStringEqual } from "@/lib/auth/timing-safe";
import { env } from "@/lib/env";

/**
 * @description Next.js App Route handler shape (second argument varies by static/dynamic segment).
 */
export type AdminRouteHandler = (
  request: NextRequest,
  ...args: unknown[]
) => Promise<Response>;

/**
 * @description Requires an authenticated admin or editor session (iron-session cookie).
 * @security Blocks unauthenticated mutation of CMS JSON and uploads.
 */
export function requireAdmin(handler: AdminRouteHandler): AdminRouteHandler {
  return async (request, ...rest) => {
    const session = await getIronSession<AdminIronSessionData>(
      await cookies(),
      getIronSessionOptions()
    );
    const ok =
      !!session.adminId &&
      (session.role === "admin" || session.role === "editor");
    if (!ok) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return handler(request, ...rest);
  };
}

/**
 * @description Requires a specific role (`admin` cannot be replaced by `editor` and vice versa depending on policy).
 * @security Enables future editor-only vs admin-only routes (e.g. billing vs content).
 */
export function requireRole(role: AdminRole) {
  return function requireRoleInner(handler: AdminRouteHandler): AdminRouteHandler {
    return async (request, ...rest) => {
      const session = await getIronSession<AdminIronSessionData>(
        await cookies(),
        getIronSessionOptions()
      );
      const ok = !!session.adminId && session.role === role;
      if (!ok) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return handler(request, ...rest);
    };
  };
}

/**
 * @description Allows revalidation when either (a) a valid admin session is present OR (b) `x-revalidate-secret` matches `REVALIDATE_SECRET` with timing-safe compare (for CI / server-to-server) without exposing the secret to the browser.
 * @security Prevents anonymous cache purge; secret header path avoids putting `REVALIDATE_SECRET` in client-side JS (which would leak it).
 */
export function requireAdminOrRevalidateSecret(
  handler: AdminRouteHandler
): AdminRouteHandler {
  return async (request, ...rest) => {
    const session = await getIronSession<AdminIronSessionData>(
      await cookies(),
      getIronSessionOptions()
    );
    const sessionOk =
      !!session.adminId &&
      (session.role === "admin" || session.role === "editor");

    const header = request.headers.get("x-revalidate-secret") ?? "";
    const secretOk = timingSafeStringEqual(header, env.REVALIDATE_SECRET);

    if (!sessionOk && !secretOk) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return handler(request, ...rest);
  };
}
