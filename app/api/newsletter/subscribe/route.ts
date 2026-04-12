/**
 * @file route.ts — /api/newsletter/subscribe
 * @description Public double opt-in subscribe: rate limit, honeypot, PENDING row, confirmation email.
 *
 * WHY: Footer/popup forms post here without admin auth.
 * HOW: IP rate limit → Zod → `newsletterService.subscribePublic`.
 * ALTERNATIVES: Edge middleware rate limit (rejected: keep logic colocated).
 *
 * @dependencies next/server, @/lib/rate-limit/newsletter-subscribe, @/lib/services/newsletter.service, @/lib/validations/newsletter.schema
 * @sideEffects Prisma upsert path, Resend email
 */

import { NextRequest, NextResponse } from "next/server";

import { allowNewsletterSubscribe } from "@/lib/rate-limit/newsletter-subscribe";
import { newsletterService } from "@/lib/services/newsletter.service";
import { PublicSubscribeSchema } from "@/lib/validations/newsletter.schema";

export const runtime = "nodejs";

function clientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  );
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  if (!allowNewsletterSubscribe(ip)) {
    return NextResponse.json(
      { message: "Too many requests. Try again later." },
      { status: 429 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = PublicSubscribeSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid request", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = await newsletterService.subscribePublic({
    email: parsed.data.email,
    source: parsed.data.source,
    locale: parsed.data.locale,
    ip,
  });

  if (result.ok === false) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({
    message: "Check your inbox to confirm your subscription.",
  });
}
