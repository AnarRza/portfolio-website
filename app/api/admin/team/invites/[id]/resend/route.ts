/**
 * @file route.ts — /api/admin/team/invites/[id]/resend
 * @description Regenerates invite token and resends email.
 */

import { NextRequest, NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/require-permission";
import { getSessionUser } from "@/lib/auth/session";
import { teamService } from "@/lib/services/team.service";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

async function handlePOST(request: NextRequest, ...rest: unknown[]) {
  const context = rest[0] as Ctx;
  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inviterLabel = actor.displayName?.trim() || actor.username;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
  const r = await teamService.resendInvite(
    context.params.id,
    actor.id,
    inviterLabel,
    ip,
  );
  if (!r.ok) {
    return NextResponse.json({ error: r.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export const POST = requireRole("SUPER_ADMIN")(handlePOST);
