/**
 * @file route.ts — POST /api/admin/auth/reset-password
 * @description Completes admin password reset with token validation + bcrypt.
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import { ResetPasswordSchema } from "@/lib/validations/admin-password-reset.schema";

export const runtime = "nodejs";

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { token, newPassword } = parsed.data;

  const user = await adminUserRepository.findActiveByPasswordResetToken(token);
  if (!user) {
    return NextResponse.json(
      { error: "Token etibarsızdır və ya müddəti bitib" },
      { status: 400 },
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await adminUserRepository.finalizePasswordReset(user.id, passwordHash);

  logAction(
    user.id,
    AuditAction.AUTH_PASSWORD_RESET,
    user.id,
    undefined,
    undefined,
    ip,
  );

  return NextResponse.json({ ok: true });
}
