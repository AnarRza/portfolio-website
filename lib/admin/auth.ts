// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Thin compatibility layer so dozens of `/api/admin/*` routes keep importing `@/lib/admin/auth` while the real session lives in `lib/auth/session` (iron-session).
// ⚡ WHY THIS APPROACH: Avoid a single huge PR touching every admin route import path.
// 🔄 ALTERNATIVES: Delete this file and import `verifyAdmin` from `lib/auth/*` everywhere (rejected: larger diff, higher regression risk for Phase 1).
// ⚠️  TRADEOFFS: Two entrypoints (`lib/admin/auth` vs `lib/auth/session`) — new code should prefer `lib/auth` directly.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { NextRequest } from "next/server";
import {
  destroySession,
  getSession as getIronAdminSession,
} from "@/lib/auth/session";

/**
 * @description Returns true when the request carries a valid iron-session staff cookie (`admin` or `editor`).
 * @security Replaces the old `admin-token` OR `admin-session` checks (both forgeable / meaningless).
 */
export async function verifyAdmin(_request?: NextRequest): Promise<boolean> {
  const s = await getIronAdminSession(_request);
  return !!s && (s.role === "admin" || s.role === "editor");
}

/**
 * @description Shape expected by legacy routes that called `getSession()` and checked `authenticated`.
 * @security `authenticated` is true only for valid sealed cookies (not merely "any object").
 */
export async function getSession(): Promise<{ authenticated: boolean }> {
  const s = await getIronAdminSession();
  return { authenticated: !!s };
}

/**
 * @description Removes the iron-session cookie (logout).
 * @security Ensures the browser no longer sends a valid sealed session.
 */
export async function logout(): Promise<void> {
  await destroySession();
}
