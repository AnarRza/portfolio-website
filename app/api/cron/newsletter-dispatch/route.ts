import { NextRequest, NextResponse } from "next/server";

import { AUDIT_ACTOR_SYSTEM } from "@/lib/audit/actions";
import { timingSafeStringEqual } from "@/lib/auth/timing-safe";
import { getEnv } from "@/lib/env";
import { newsletterService } from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const header = request.headers.get("x-revalidate-secret") ?? "";
  if (!timingSafeStringEqual(header, getEnv().REVALIDATE_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await newsletterService.dispatchDueScheduledCampaigns(
    AUDIT_ACTOR_SYSTEM,
    25,
  );
  return NextResponse.json({ ok: true, ...result });
}
