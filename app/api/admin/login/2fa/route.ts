

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { verifySync } from "otplib";
import { z } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { decryptAesGcm } from "@/lib/crypto/field-crypto";
import { getEnv } from "@/lib/env";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import { createSession, getTotpPendingPayload } from "@/lib/auth/session";

export const runtime = "nodejs";

const bodySchema = z.object({
  code: z.string().min(6).max(32).trim(),
});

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
  const pending = await getTotpPendingPayload();
  if (!pending) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const user = await adminUserRepository.findById(pending.adminId);
  if (!user?.totpEnabled || !user.totpSecret) {
    return NextResponse.json({ error: "Two-factor not configured" }, { status: 400 });
  }

  const totpKey = getEnv().TOTP_SECRET;
  if (!totpKey) {
    return NextResponse.json({ error: "TOTP_SECRET is not configured" }, { status: 503 });
  }

  let secretPlain: string;
  try {
    secretPlain = decryptAesGcm(user.totpSecret, totpKey);
  } catch {
    return NextResponse.json({ error: "Invalid server configuration" }, { status: 500 });
  }

  const code = parsed.data.code.replace(/\s+/g, "");
  let ok = false;
  if (/^\d{6}$/.test(code)) {
    ok = verifySync({ token: code, secret: secretPlain }).valid;
  }

  if (!ok && user.backupCodes.length > 0) {
    for (let i = 0; i < user.backupCodes.length; i += 1) {
      const h = user.backupCodes[i];
      if (await bcrypt.compare(code, h)) {
        ok = true;
        const next = user.backupCodes.filter((_, j) => j !== i);
        await adminUserRepository.update(user.id, { backupCodes: { set: next } });
        break;
      }
    }
  }

  if (!ok) {
    logAction(user.id, AuditAction.AUTH_LOGIN_FAILURE, undefined, undefined, { reason: "totp_invalid" }, ip);
    return NextResponse.json({ error: "Invalid code" }, { status: 401 });
  }

  await createSession(null, {
    adminId: user.id,
    role: user.role,
    username: user.username,
    loggedInAt: Date.now(),
    totpPending: false,
    totpVerified: true,
  });

  logAction(user.id, AuditAction.AUTH_TWO_FACTOR_LOGIN, undefined, undefined, { ok: true }, ip);

  return NextResponse.json({ success: true });
}
