/**
 * @file route.ts — /api/admin/team/[id]
 * @description Single staff member read + PATCH (role / active flag).
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/require-permission";
import { getSessionUser } from "@/lib/auth/session";
import { teamService } from "@/lib/services/team.service";
import { PatchMemberBodySchema } from "@/lib/validations/team.schema";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

async function handleGET(_request: NextRequest, ...rest: unknown[]) {
  const context = rest[0] as Ctx;
  const row = await teamService.getMemberById(context.params.id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { passwordHash: _p, ...safe } = row;
  return NextResponse.json({ data: safe });
}

async function handlePATCH(request: NextRequest, ...rest: unknown[]) {
  const context = rest[0] as Ctx;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = PatchMemberBodySchema.safeParse(json);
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
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
  const id = context.params.id;

  if (parsed.data.role !== undefined) {
    const r = await teamService.updateMemberRole(
      id,
      parsed.data.role,
      actor.id,
      ip,
    );
    if (!r.ok) {
      return NextResponse.json({ error: r.message }, { status: 400 });
    }
  } else if (parsed.data.isActive === true) {
    const r = await teamService.reactivateMember(id, actor.id, ip);
    if (!r.ok) return NextResponse.json({ error: r.message }, { status: 400 });
  } else if (parsed.data.isActive === false) {
    const r = await teamService.deactivateMember(id, actor.id, ip);
    if (!r.ok) return NextResponse.json({ error: r.message }, { status: 400 });
  }

  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/settings/team`);
  }
  const row = await teamService.getMemberById(id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { passwordHash: _p, ...safe } = row;
  return NextResponse.json({ ok: true, data: safe });
}

export const GET = requireRole("SUPER_ADMIN")(handleGET);
export const PATCH = requireRole("SUPER_ADMIN")(handlePATCH);
