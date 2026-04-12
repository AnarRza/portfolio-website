/**
 * @file route.ts — /api/newsletter/unsubscribe/[token]
 * @description One-click unsubscribe from footer links → redirect to acknowledgement page.
 *
 * WHY: CAN-SPAM/GDPR friendly minimal friction path.
 * HOW: `unsubToken` lookup → `UNSUBSCRIBED` → 307 to `/[locale]/newsletter/unsubscribed`.
 * ALTERNATIVES: POST-only unsubscribe (rejected: email clients need GET).
 *
 * @dependencies next/server, @/lib/env, @/lib/services/newsletter.service
 * @sideEffects Prisma update, optional courtesy email (service)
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
  const r = await newsletterService.unsubscribeByToken(context.params.token);
  if (!r.ok) {
    return new NextResponse("Invalid link", { status: 404 });
  }
  const base = getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return NextResponse.redirect(`${base}/${locale}/newsletter/unsubscribed`, 307);
}
