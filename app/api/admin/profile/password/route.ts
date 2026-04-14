/**
 * @file Change admin password — bcrypt, audit, destroys session (client must re-login).
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { requireAdmin } from "@/lib/auth/middleware";
import { destroySession, getSessionUser } from "@/lib/auth/session";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import { changePasswordSchema } from "@/lib/validations/password.schema";

export const runtime = "nodejs";

function clientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
}

async function handlePATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Cari şifrə yanlışdır" }, { status: 401 });
  }

  const nextHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await adminUserRepository.update(user.id, {
    passwordHash: nextHash,
    totpEnabled: false,
    totpSecret: null,
    totpVerifiedAt: null,
    backupCodes: { set: [] },
  });

  logAction(user.id, AuditAction.AUTH_PASSWORD_CHANGE, user.id, undefined, { ok: true }, clientIp(request));

  await destroySession();

  return NextResponse.json({ success: true });
}

export const PATCH = requireAdmin(handlePATCH);
