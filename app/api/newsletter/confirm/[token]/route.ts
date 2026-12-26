import { NextRequest, NextResponse } from "next/server";

import { getEnv } from "@/lib/env";
import { newsletterService } from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

type RouteCtx = { params: { token: string } };

export async function GET(request: NextRequest, context: RouteCtx) {
  const localeRaw = request.nextUrl.searchParams.get("nextLocale");
  const locale =
    localeRaw === "en" || localeRaw === "ru" || localeRaw === "az" ? localeRaw : "az";
  const r = await newsletterService.confirmSubscription(context.params.token);
  if (!r.ok) {
    return new NextResponse("Invalid or expired token", { status: 404 });
  }
  const base = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return NextResponse.redirect(`${base}/${locale}/newsletter/confirmed`, 307);
}
