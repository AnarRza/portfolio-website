

import { NextRequest, NextResponse } from "next/server";

import { createSession } from "@/lib/auth/session";
import { teamService } from "@/lib/services/team.service";
import { AcceptInviteSchema } from "@/lib/validations/team.schema";

export const runtime = "nodejs";

type Ctx = { params: { token: string } };

export async function GET(_request: NextRequest, context: Ctx) {
  const info = await teamService.inspectInviteToken(context.params.token);
  if (!info.found) {
    return NextResponse.json({ valid: false }, { status: 404 });
  }
  return NextResponse.json({
    valid: info.valid,
    email: info.email,
    role: info.role,
    expired: info.expired,
    used: info.used,
    inviterName: info.inviterName,
  });
}

export async function POST(request: NextRequest, context: Ctx) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = AcceptInviteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
  const res = await teamService.acceptInvite(context.params.token, parsed.data, ip);
  if (!res.ok) {
    const status = res.code === "invalid" ? 400 : 400;
    return NextResponse.json({ error: res.message, code: res.code }, { status });
  }
  await createSession(null, {
    adminId: res.user.id,
    role: res.user.role,
    username: res.user.username,
    loggedInAt: Date.now(),
  });
  return NextResponse.json(
    { ok: true, redirect: `/az/admin/dashboard` },
    { status: 201 },
  );
}
