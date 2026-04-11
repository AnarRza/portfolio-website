// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Clears the iron-session cookie on logout (must match login cookie name/options).
// ⚡ WHY THIS APPROACH: `destroySession` delegates to iron-session `destroy` + `save`.
// 🔄 ALTERNATIVES: Client-only cookie deletion (rejected: cannot clear httpOnly from JS).
// ⚠️  TRADEOFFS: Stateless logout cannot revoke other devices without secret rotation.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextResponse } from "next/server";
import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { destroySession, getSession } from "@/lib/auth/session";

/**
 * @description Removes the admin session cookie.
 * @security Prevents reuse of the same sealed cookie after logout on this browser.
 */
export async function POST() {
  const session = await getSession();
  const actorId = session?.adminId;
  await destroySession();
  if (actorId) {
    logAction(actorId, AuditAction.AUTH_LOGOUT, undefined, undefined, undefined, undefined);
  }
  return NextResponse.json({ success: true });
}
