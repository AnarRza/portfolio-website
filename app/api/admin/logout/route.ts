import { NextResponse } from "next/server";
import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { destroySession, getSession } from "@/lib/auth/session";

/** Removes the admin session cookie. */
export async function POST() {
  const session = await getSession();
  const actorId = session?.adminId;
  await destroySession();
  if (actorId) {
    logAction(actorId, AuditAction.AUTH_LOGOUT, undefined, undefined, undefined, undefined);
  }
  return NextResponse.json({ success: true });
}
