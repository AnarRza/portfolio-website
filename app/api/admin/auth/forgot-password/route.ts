/**
 * @file route.ts — POST /api/admin/auth/forgot-password
 * @description Starts admin password reset flow; always 200 to avoid email enumeration.
 */

import { randomBytes } from "crypto";

import { NextRequest, NextResponse } from "next/server";

import { sendEmail } from "@/lib/email";
import { renderPasswordResetEmail } from "@/lib/email/templates/password-reset";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
import { absoluteUrl } from "@/lib/seo/site-url";
import { ForgotPasswordSchema } from "@/lib/validations/admin-password-reset.schema";

export const runtime = "nodejs";

const RESET_TOKEN_BYTES = 32;
const EXPIRY_MS = 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    let body: unknown = {};
    try {
      body = await request.json();
    } catch {
      /* ignore invalid JSON — respond neutrally */
    }

    const parsed = ForgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: true });
    }

    const { email, locale: localeRaw } = parsed.data;
    const locale =
      localeRaw === "en" || localeRaw === "ru" || localeRaw === "az"
        ? localeRaw
        : "az";

    const user = await adminUserRepository.findByEmail(email);
    if (!user?.email || !user.isActive) {
      return NextResponse.json({ ok: true });
    }

    const token = randomBytes(RESET_TOKEN_BYTES).toString("hex");
    const expiresAt = new Date(Date.now() + EXPIRY_MS);

    await adminUserRepository.setPasswordResetToken(user.id, token, expiresAt);

    const resetPath = `/${locale}/admin/reset-password?token=${encodeURIComponent(token)}`;
    const resetUrl = absoluteUrl(resetPath);

    const html = renderPasswordResetEmail({
      resetUrl,
      validHours: 1,
    });

    await sendEmail({
      to: user.email,
      subject: "Şifrə sıfırlama",
      html,
      tags: [{ name: "type", value: "admin_password_reset" }],
    });
  } catch (err) {
    console.error("[forgot-password]", err);
  }

  return NextResponse.json({ ok: true });
}
