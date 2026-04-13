import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { getIronSession } from "iron-session";

import {
  getIronSessionOptions,
  type AdminIronSessionData,
} from "@/lib/auth/iron-config";
import { defaultLocale, locales } from "./i18n/routing";

const intlMiddleware = createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: "always",
});

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/_next") || pathname.startsWith("/_vercel")) {
    return NextResponse.next();
  }

  const teamMatch = pathname.match(/^\/(az|en|ru)\/admin\/settings\/team\/?$/);
  if (teamMatch) {
    const res = NextResponse.next();
    const session = await getIronSession<AdminIronSessionData>(
      request,
      res,
      getIronSessionOptions(),
    );
    const ok =
      !!session.adminId &&
      !!session.username &&
      session.role === "SUPER_ADMIN";
    if (!ok) {
      const url = request.nextUrl.clone();
      url.pathname = `/${teamMatch[1]}/admin/unauthorized`;
      return NextResponse.redirect(url);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
