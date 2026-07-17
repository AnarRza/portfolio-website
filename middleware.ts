import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { getIronSession } from "iron-session";

import {
  getIronSessionOptions,
  type AdminIronSessionData,
} from "@/lib/auth/iron-config";
import { routing } from "./i18n/navigation";

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/_next") || pathname.startsWith("/_vercel")) {
    return NextResponse.next();
  }

  const adminMatch = pathname.match(/^\/(az|en|ru)\/admin(?:\/(.*))?$/);
  if (adminMatch) {
    const locale = adminMatch[1];
    const subpath = adminMatch[2] || "";

    const isPublicAdmin =
      subpath.startsWith("login") ||
      subpath.startsWith("forgot-password") ||
      subpath.startsWith("reset-password") ||
      subpath.startsWith("unauthorized");

    if (!isPublicAdmin) {
      const res = NextResponse.next();
      const session = await getIronSession<AdminIronSessionData>(
        request,
        res,
        getIronSessionOptions(),
      );

      const isAuthenticated =
        !!session.adminId && !!session.username && !!session.role;
      const isPending2fa = session.totpPending === true;

      if (!isAuthenticated || isPending2fa) {
        const url = request.nextUrl.clone();
        url.pathname = `/${locale}/admin/login`;
        return NextResponse.redirect(url);
      }

      if (
        subpath.startsWith("settings/team") &&
        session.role !== "SUPER_ADMIN"
      ) {
        const url = request.nextUrl.clone();
        url.pathname = `/${locale}/admin/unauthorized`;
        return NextResponse.redirect(url);
      }
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
