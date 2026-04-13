/**
 * @file route.ts — /api/admin/team
 * @description List staff members and send invites (SUPER_ADMIN only).
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/require-permission";
import { getSessionUser } from "@/lib/auth/session";
import { teamService } from "@/lib/services/team.service";
import { InviteMemberSchema, TeamFilterSchema } from "@/lib/validations/team.schema";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
  const parsed = TeamFilterSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const rows = await teamService.getTeamMembers(parsed.data);
  const data = rows.map(
    ({
      passwordHash: _p,
      ...rest
    }) => rest,
  );
  return NextResponse.json({ data, total: data.length });
}

async function handlePOST(request: NextRequest) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = InviteMemberSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const inviterLabel = actor.displayName?.trim() || actor.username;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
  const res = await teamService.inviteMember(
    parsed.data,
    actor.id,
    inviterLabel,
    ip,
  );
  if (!res.ok) {
    return NextResponse.json({ error: res.message }, { status: 400 });
  }
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/settings/team`);
  }
  return NextResponse.json({ ok: true, data: { id: res.invite.id } }, { status: 201 });
}

export const GET = requireRole("SUPER_ADMIN")(handleGET);
export const POST = requireRole("SUPER_ADMIN")(handlePOST);
