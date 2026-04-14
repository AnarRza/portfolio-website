/**
 * @file Begin TOTP enrollment — returns QR + otpauth URL; persists encrypted secret (not yet enabled).
 */

import { NextResponse } from "next/server";
import { generateSecret, generateURI } from "otplib";
import QRCode from "qrcode";

import { requireAdmin } from "@/lib/auth/middleware";
import { getSessionUser } from "@/lib/auth/session";
import { encryptAesGcm } from "@/lib/crypto/field-crypto";
import { getEnv } from "@/lib/env";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";

export const runtime = "nodejs";

async function handleGET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.totpEnabled) {
    return NextResponse.json({ error: "Two-factor is already enabled" }, { status: 400 });
  }
  const key = getEnv().TOTP_SECRET;
  if (!key) {
    return NextResponse.json({ error: "TOTP_SECRET is not configured" }, { status: 503 });
  }

  const secret = generateSecret();
  const enc = encryptAesGcm(secret, key);
  await adminUserRepository.update(user.id, {
    totpSecret: enc,
    totpEnabled: false,
    backupCodes: { set: [] },
  });

  const issuer = "PortfolioAdmin";
  const otpauth = generateURI({
    issuer,
    label: user.username,
    secret,
  });
  const qrDataUrl = await QRCode.toDataURL(otpauth, { margin: 1, width: 220 });

  return NextResponse.json({
    data: {
      otpauthUrl: otpauth,
      qrDataUrl,
      manualKey: secret,
    },
  });
}

export const GET = requireAdmin(handleGET);
