/**
 * @file Confirms TOTP enrollment, enables 2FA, issues backup codes (bcrypt hashed in DB).
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { verifySync } from "otplib";
import { randomBytes } from "crypto";
import { z } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { requireAdmin } from "@/lib/auth/middleware";
import { decryptAesGcm } from "@/lib/crypto/field-crypto";
import { getEnv } from "@/lib/env";
import { createSession, getSessionUser } from "@/lib/auth/session";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";

export const runtime = "nodejs";

const bodySchema = z.object({
  code: z.string().min(6).max(12).trim(),
});

function clientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
}

function genBackupCodes(n: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < n; i += 1) {
    out.push(randomBytes(5).toString("hex").toUpperCase());
  }
  return out;
}

async function handlePOST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.totpEnabled) {
    return NextResponse.json({ error: "Already enabled" }, { status: 400 });
  }
  if (!user.totpSecret) {
    return NextResponse.json({ error: "Run setup first" }, { status: 400 });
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

  const key = getEnv().TOTP_SECRET;
  if (!key) {
    return NextResponse.json({ error: "TOTP_SECRET is not configured" }, { status: 503 });
  }

  let secretPlain: string;
  try {
    secretPlain = decryptAesGcm(user.totpSecret, key);
  } catch {
    return NextResponse.json({ error: "Decryption failed" }, { status: 500 });
  }

  const token = parsed.data.code.replace(/\s+/g, "");
  const v = verifySync({ token, secret: secretPlain });
  if (!v.valid) {
    return NextResponse.json({ error: "Invalid code" }, { status: 400 });
  }

  const plainCodes = genBackupCodes(8);
  const hashed = await Promise.all(plainCodes.map((c) => bcrypt.hash(c, 12)));

  await adminUserRepository.update(user.id, {
    totpEnabled: true,
    totpVerifiedAt: new Date(),
    backupCodes: { set: hashed },
  });

  await createSession(null, {
    adminId: user.id,
    role: user.role,
    username: user.username,
    loggedInAt: Date.now(),
    totpPending: false,
    totpVerified: true,
  });

  logAction(
    user.id,
    AuditAction.AUTH_TWO_FACTOR_SETUP,
    user.id,
    { enabled: false },
    { enabled: true },
    clientIp(request),
  );

  return NextResponse.json({
    data: {
      backupCodes: plainCodes,
    },
  });
}

export const POST = requireAdmin(handlePOST);
