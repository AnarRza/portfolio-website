/**
 * @file Admin analytics overview — daily series, live 24h counter, locale breakdown.
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { analyticsService } from "@/lib/services/analytics.service";
import { adminAnalyticsRangeQuerySchema } from "@/lib/validations/analytics.schema";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = adminAnalyticsRangeQuerySchema.safeParse({
    from: raw.from,
    to: raw.to,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const from = new Date(parsed.data.from);
  const to = new Date(parsed.data.to);
  const data = await analyticsService.getAdminOverview({ from, to });
  return NextResponse.json({ data });
}

export const GET = requireAdmin(requirePermission("analytics", "read")(handleGET));
