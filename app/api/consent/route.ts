import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { allowConsentLog } from "@/lib/rate-limit/consent-log";
import { clientIpFromRequest, gdprService } from "@/lib/services/gdpr.service";
import { ConsentPostBodySchema } from "@/lib/validations/gdpr.schema";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const ip = clientIpFromRequest(request);
  if (!allowConsentLog(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const body = ConsentPostBodySchema.parse(json);
    const row = await gdprService.logConsent(body, request);
    return NextResponse.json({ id: row.id }, { status: 201 });
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", issues: e.flatten() },
        { status: 400 },
      );
    }
    console.error("consent POST failed", e);
    return NextResponse.json({ error: "Failed to log consent" }, { status: 500 });
  }
}
