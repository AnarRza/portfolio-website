// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Single entry for admin authentication using sealed cookies instead of forgeable base64 tokens.
// ⚡ WHY THIS APPROACH: Zod validates body; timing-safe compares for env secrets; iron-session persists role; rate limit slows brute force.
// 🔄 ALTERNATIVES: OAuth-only admin (rejected: marketing site wants simple env credentials); magic link (rejected: email infra not guaranteed).
// ⚠️  TRADEOFFS: Env-held plaintext password — acceptable only with strong unique password + HTTPS; prefer SSO later.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuditAction, AUDIT_ACTOR_SYSTEM } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { createSession } from "@/lib/auth/session";
import { timingSafeStringEqual } from "@/lib/auth/timing-safe";
import {
  clearLoginAttempts,
  registerFailedLoginAttempt,
} from "@/lib/auth/login-rate-limit";
import { env } from "@/lib/env";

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

/**
 * @description Authenticates admin credentials and issues an iron-session cookie.
 * @security Rate limits failed attempts; uses timing-safe compares; never echoes which field failed.
 * @throws {Error} Never — returns JSON errors instead.
 */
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
      { status: 400 }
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
      }
    );
  }

  const userOk = timingSafeStringEqual(username, env.ADMIN_USERNAME);
  const passOk = timingSafeStringEqual(password, env.ADMIN_PASSWORD);

  if (!userOk || !passOk) {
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
      { status: 401 }
    );
  }

  clearLoginAttempts(ip);

  await createSession(null, {
    adminId: env.ADMIN_USERNAME,
    role: "admin",
    loggedInAt: Date.now(),
  });

  logAction(
    env.ADMIN_USERNAME,
    AuditAction.AUTH_LOGIN,
    undefined,
    undefined,
    { ok: true },
    ip,
  );

  return NextResponse.json({ success: true });
}
