

import { NextRequest, NextResponse } from "next/server";

import { buildAdminNavItems } from "@/lib/auth/admin-nav";
import { getSessionUser } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const localeParam = request.nextUrl.searchParams.get("locale");
  const locale =
    localeParam === "en" || localeParam === "ru" || localeParam === "az"
      ? localeParam
      : "az";

  return NextResponse.json({
    data: {
      username: user.username,
      role: user.role,
      items: buildAdminNavItems(locale, user.role),
    },
  });
}
