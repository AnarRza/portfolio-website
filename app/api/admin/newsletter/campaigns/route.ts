/**
 * @file route.ts — /api/admin/newsletter/campaigns
 * @description Campaign list and create.
 *
 * WHY: Campaign tab loads this endpoint; POST creates drafts or scheduled rows.
 * HOW: `requireAdmin` → Zod on POST → `newsletterService`.
 * ALTERNATIVES: tRPC (rejected: not in stack).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects POST: Prisma insert + audit + revalidate (service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  NewsletterValidationError,
  newsletterService,
} from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await newsletterService.getCampaigns(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    data: result.data,
    total: result.total,
    page: result.page,
  });
}

async function handlePOST(request: NextRequest) {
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
  try {
    const row = await newsletterService.createCampaignFromAdmin(
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data: row }, { status: 201 });
  } catch (e) {
    if (e instanceof NewsletterValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    throw e;
  }
}

export const GET = requireAdmin(requirePermission("newsletter", "read")(handleGET));
export const POST = requireAdmin(requirePermission("newsletter", "create")(handlePOST));
