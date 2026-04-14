/**
 * @file route.ts — /api/admin/login
 * @description DB-backed staff login (bcrypt) with iron-session cookie.
 */

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { AuditAction, AUDIT_ACTOR_SYSTEM } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { createSession } from "@/lib/auth/session";
import {
  clearLoginAttempts,
  registerFailedLoginAttempt,
} from "@/lib/auth/login-rate-limit";
import { adminUserRepository } from "@/lib/repositories/admin-user.repository";
const loginBodySchema = z.object({
  username: z.string().min(1).max(256),
  password: z.string().min(1).max(256),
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

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const ip = clientIp(request);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { username, password } = parsed.data;

  const limit = registerFailedLoginAttempt(ip);
  if (limit.ok === false) {
    logAction(
      AUDIT_ACTOR_SYSTEM,
      AuditAction.AUTH_LOGIN_RATE_LIMITED,
      undefined,
      undefined,
      { retryAfterSec: limit.retryAfterSec },
      ip,
    );
    return NextResponse.json(
      { error: "Too many login attempts", retryAfterSec: limit.retryAfterSec },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSec),
        },
      },
    );
  }

  const user = await adminUserRepository.findByUsername(username);
  let authenticated = false;

  if (user && user.isActive) {
    authenticated = await bcrypt.compare(password, user.passwordHash);
  }

  if (!authenticated || !user) {
    logAction(
      AUDIT_ACTOR_SYSTEM,
      AuditAction.AUTH_LOGIN_FAILURE,
      undefined,
      undefined,
      { reason: "invalid_credentials" },
      ip,
    );
    return NextResponse.json(
      { error: "Invalid username or password" },
      { status: 401 },
    );
  }

  clearLoginAttempts(ip);

  if (user.totpEnabled) {
    await createSession(null, {
      adminId: user.id,
      role: user.role,
      username: user.username,
      loggedInAt: Date.now(),
      totpPending: true,
      totpVerified: false,
    });
    await adminUserRepository.updateLastLogin(user.id);
    logAction(user.id, AuditAction.AUTH_LOGIN, undefined, undefined, { ok: true, totp: "pending" }, ip);
    return NextResponse.json({ success: true, needsTwoFactor: true });
  }

  await createSession(null, {
    adminId: user.id,
    role: user.role,
    username: user.username,
    loggedInAt: Date.now(),
    totpPending: false,
    totpVerified: false,
  });

  await adminUserRepository.updateLastLogin(user.id);

  logAction(user.id, AuditAction.AUTH_LOGIN, undefined, undefined, { ok: true }, ip);

  return NextResponse.json({ success: true, needsTwoFactor: false });
}
