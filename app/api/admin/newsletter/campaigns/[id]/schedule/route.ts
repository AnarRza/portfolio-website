/**
 * @file route.ts — /api/admin/newsletter/campaigns/[id]/schedule
 * @description Schedule a campaign for future send, or cancel a scheduled campaign.
 *
 * WHY: Separates scheduling from content edits and send batches.
 * HOW: POST Zod `{ scheduledAt }` → `scheduleCampaign`; DELETE → `cancelSchedule`.
 * ALTERNATIVES: Single PATCH on campaign (rejected: explicit routes in spec).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service, @/lib/validations/newsletter.schema
 * @sideEffects Prisma updates, audit, revalidate (service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";
import { CampaignScheduleSchema } from "@/lib/validations/newsletter.schema";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

type RouteCtx = { params: { id: string } };

async function handlePOST(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = CampaignScheduleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const row = await newsletterService.scheduleCampaign(
    context.params.id,
    parsed.data.scheduledAt,
    session.adminId,
    adminClientIp(request),
  );
  if (!row) {
    return NextResponse.json({ error: "Cannot schedule" }, { status: 400 });
  }
  return NextResponse.json({ ok: true, data: row });
}

async function handleDELETE(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const row = await newsletterService.cancelSchedule(
    context.params.id,
    session.adminId,
    adminClientIp(request),
  );
  if (!row) {
    return NextResponse.json({ error: "Not scheduled" }, { status: 400 });
  }
  return NextResponse.json({ ok: true, data: row });
}

export const POST = requireAdmin(requirePermission("newsletter", "update")(handlePOST));
export const DELETE = requireAdmin(requirePermission("newsletter", "delete")(handleDELETE));
