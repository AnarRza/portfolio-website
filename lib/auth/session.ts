// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Replace forgeable `admin-token` base64 cookies with an encrypted, signed server-side session blob (iron-session).
// ⚡ WHY THIS APPROACH: iron-session seals data into one cookie using `SESSION_SECRET` — no server session store, works on App Router with `cookies()`.
// 🔄 ALTERNATIVES: jose-signed JWT in cookie (rejected: often not encrypted, larger foot-gun); next-auth (rejected: heavy for single admin user); Lucia (rejected: usually wants a DB adapter).
// ⚠️  TRADEOFFS: Stateless cookie = cannot revoke session server-side without rotation/blacklist; secret leak compromises all sessions until rotation.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//
// WHY iron-session over JWT cookies?
// - Iron-session encrypts + authenticates the payload; many JWT setups only sign (payload visible) or developers disable encryption.
// - No `exp`/`nbf` foot-guns if misconfigured — ttl is explicit in iron-session options.
//
// ALTERNATIVES: jose (JWT) — use when third parties must verify tokens without shared encryption secret; next-auth — OAuth + many providers; lucia-auth — first-class DB sessions.
//
// TRADEOFF: We gain tamper-proof admin identity in one cookie; we give up instant global logout without changing SESSION_SECRET or adding a server-side session version field.

import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getIronSession, type SessionOptions } from "iron-session";
import { getEnv } from "@/lib/env";

export type AdminRole = "admin" | "editor";

/** Sealed session payload stored inside the iron-session cookie. */
export type AdminIronSessionData = {
  adminId?: string;
  role?: AdminRole;
  loggedInAt?: number;
};

export type AdminSessionPayload = {
  adminId: string;
  role: AdminRole;
  loggedInAt: number;
};

const COOKIE_NAME = "portfolio_admin_session";

/**
 * @description Builds iron-session options from validated environment (password length enforced by env schema).
 * @security httpOnly + sameSite + secure in production reduce XSS/CSRF cookie theft surface.
 */
export function getIronSessionOptions(): SessionOptions {
  const e = getEnv();
  return {
    cookieName: COOKIE_NAME,
    password: e.SESSION_SECRET,
    ttl: 60 * 60 * 24,
    cookieOptions: {
      httpOnly: true,
      secure: e.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

/**
 * @description Reads the current iron-session and returns a typed payload or `null` if not logged in.
 * @param _request Optional `NextRequest` for API symmetry with other frameworks; App Router uses `cookies()` from `next/headers`.
 * @security Returns null instead of throwing on missing/invalid cookie (handled as unauthenticated).
 */
export async function getSession(
  _request?: NextRequest
): Promise<AdminSessionPayload | null> {
  const session = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions()
  );
  if (!session.adminId || !session.role) {
    return null;
  }
  return {
    adminId: session.adminId,
    role: session.role,
    loggedInAt: session.loggedInAt ?? Date.now(),
  };
}

/**
 * @description Persists admin identity into an encrypted session cookie. App Router has no `res`; sealing uses `cookies().set` internally via `save()`.
 * @param _response Reserved for Pages Router / Express parity — unused in App Router.
 * @security Prevents client-side forgery of `adminId`/`role` because values are sealed with `SESSION_SECRET`.
 * @throws {Error} If iron-session cannot seal (e.g. misconfigured password).
 */
export async function createSession(
  _response: unknown,
  data: AdminSessionPayload
): Promise<void> {
  const session = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions()
  );
  session.adminId = data.adminId;
  session.role = data.role;
  session.loggedInAt = data.loggedInAt;
  await session.save();
}

/**
 * @description Destroys the session cookie (logout).
 * @param _response Reserved for non-App-Router adapters.
 * @security Clears sealed cookie so subsequent requests are unauthenticated.
 */
export async function destroySession(_response?: unknown): Promise<void> {
  const session = await getIronSession<AdminIronSessionData>(
    await cookies(),
    getIronSessionOptions()
  );
  session.destroy();
  await session.save();
}

/** @description Cookie name for tests / documentation (avoid magic strings elsewhere). */
export function getAdminSessionCookieName(): string {
  return COOKIE_NAME;
}
