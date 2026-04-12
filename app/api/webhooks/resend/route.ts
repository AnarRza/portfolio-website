/**
 * @file route.ts — /api/webhooks/resend
 * @description Ingest Resend webhook events (opens/clicks/bounces/complaints) with Svix signature verification.
 *
 * WHY: Close the loop on deliverability + campaign analytics.
 * HOW: Raw body → `Webhook.verify` → JSON parse → `WebhookEventSchema` → `processWebhookEvent`.
 * ALTERNATIVES: Unsigned webhook (rejected: trivially forgeable).
 *
 * @dependencies next/server, svix, @/lib/env, @/lib/services/newsletter.service, @/lib/validations/newsletter.schema
 * @sideEffects Prisma updates, audit (service), revalidate (service)
 */

import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";

import { getEnv } from "@/lib/env";
import { newsletterService } from "@/lib/services/newsletter.service";
import { WebhookEventSchema } from "@/lib/validations/newsletter.schema";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = getEnv().RESEND_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const svixId = request.headers.get("svix-id");
  const svixTimestamp = request.headers.get("svix-timestamp");
  const svixSignature = request.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing signature headers" }, { status: 400 });
  }

  const raw = await request.text();
  let payload: unknown;
  try {
    const wh = new Webhook(secret);
    payload = wh.verify(raw, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as unknown;
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const parsed = WebhookEventSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const data =
    parsed.data.data && typeof parsed.data.data === "object" && !Array.isArray(parsed.data.data)
      ? (parsed.data.data as Record<string, unknown>)
      : undefined;

  await newsletterService.processWebhookEvent({
    type: parsed.data.type,
    data,
  });

  return NextResponse.json({ ok: true });
}
