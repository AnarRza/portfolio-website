/**
 * @file Disable TOTP for the current admin (password + TOTP or backup code required).
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { verifySync } from "otplib";
import { z } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { requireAdmin } from "@/lib/auth/middleware";
import { decryptAesGcm } from "@/lib/crypto/field-crypto";
import { getEnv } from "@/lib/env";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import { getSessionUser } from "@/lib/auth/session";

export const runtime = "nodejs";

const bodySchema = z.object({
  password: z.string().min(1).max(256),
  code: z.string().min(6).max(32).trim(),
});

function clientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
}

async function handleDELETE(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.totpEnabled) {
    return NextResponse.json({ error: "Two-factor is not enabled" }, { status: 400 });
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

  const okPass = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!okPass) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const key = getEnv().TOTP_SECRET;
  if (!key || !user.totpSecret) {
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 503 });
  }

  const secretPlain = decryptAesGcm(user.totpSecret, key);
  const code = parsed.data.code.replace(/\s+/g, "");
  let okTotp = false;
  if (/^\d{6}$/.test(code)) {
    okTotp = verifySync({ token: code, secret: secretPlain }).valid;
  }
  if (!okTotp && user.backupCodes.length > 0) {
    for (const h of user.backupCodes) {
      if (await bcrypt.compare(code, h)) {
        okTotp = true;
        break;
      }
    }
  }
  if (!okTotp) {
    return NextResponse.json({ error: "Invalid code" }, { status: 401 });
  }

  await adminUserRepository.update(user.id, {
    totpEnabled: false,
    totpSecret: null,
    totpVerifiedAt: null,
    backupCodes: { set: [] },
  });

  logAction(
    user.id,
    AuditAction.AUTH_TWO_FACTOR_DISABLE,
    user.id,
    { totpEnabled: true },
    { totpEnabled: false },
    clientIp(request),
  );

  return NextResponse.json({ success: true });
}

export const DELETE = requireAdmin(handleDELETE);
