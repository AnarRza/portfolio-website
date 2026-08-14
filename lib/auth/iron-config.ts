

import type { SessionOptions } from "iron-session";
import type { AdminRole } from "@prisma/client";

import { getEnv } from "@/lib/env";

export type AdminIronSessionData = {
  adminId?: string;
  role?: AdminRole;
  username?: string;
  loggedInAt?: number;
  totpPending?: boolean;
  totpVerified?: boolean;
};

const COOKIE_NAME = "portfolio_admin_session";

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

export function getAdminSessionCookieName(): string {
  return COOKIE_NAME;
}
