/**
 * @file route.ts — /api/admin/newsletter/campaigns/[id]/duplicate
 * @description Clone a campaign as a fresh `DRAFT` row.
 *
 * WHY: Faster iteration on successful templates.
 * HOW: `requireAdmin` → `duplicateCampaign` → audit + revalidate.
 * ALTERNATIVES: Version table (rejected: not requested).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects Prisma insert, audit, revalidate (service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { newsletterService } from "@/lib/services/newsletter.service";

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
  try {
    const row = await newsletterService.duplicateCampaign(
      context.params.id,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data: row }, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    throw e;
  }
}

export const POST = requireAdmin(handlePOST);
