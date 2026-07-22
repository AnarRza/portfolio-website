import { NextRequest, NextResponse } from "next/server";

import { allowAnalyticsTrack } from "@/lib/rate-limit/analytics-track";
import { analyticsService } from "@/lib/services/analytics.service";
import { analyticsTrackEventSchema } from "@/lib/validations/analytics.schema";

export const runtime = "nodejs";

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limit = allowAnalyticsTrack(ip);
  if (limit.ok === false) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = analyticsTrackEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  await analyticsService.recordEvent({
    category: parsed.data.category,
    action: parsed.data.action,
    label: parsed.data.label ?? null,
    value: parsed.data.value ?? null,
    path: parsed.data.path,
    ip,
    sessionId: parsed.data.sessionId ?? null,
  });

  return NextResponse.json({ ok: true });
}
