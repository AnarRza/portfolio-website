/**
 * @file route.ts — /api/newsletter/confirm/[token]
 * @description Double opt-in confirmation link handler → redirect to public thank-you page.
 *
 * WHY: Email clients open GET links; token stays out of the marketing pages.
 * HOW: Validate token window → mark `ACTIVE` → 307 redirect to `/[locale]/newsletter/confirmed`.
 * ALTERNATIVES: POST + form (rejected: email UX requires GET).
 *
 * @dependencies next/server, @/lib/services/newsletter.service
 * @sideEffects Prisma update, optional welcome email (service)
 */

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
