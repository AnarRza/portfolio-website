/**
 * @file route.ts — /api/admin/newsletter/campaigns/[id]
 * @description Single campaign read, update, delete.
 *
 * WHY: Editor page hydration + autosave PATCH + destructive DELETE.
 * HOW: `requireAdmin` → Zod on PATCH → service guards `SENT` immutability + `SENDING` delete lock.
 * ALTERNATIVES: PATCH-only archive (rejected: explicit DELETE in spec).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects PATCH/DELETE: Prisma + audit + revalidate (service)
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

type RouteCtx = { params: { id: string } };

async function handleGET(_request: NextRequest, context: RouteCtx) {
  const row = await newsletterService.getCampaignForEdit(context.params.id);
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    ...row.campaign,
    activeRecipients: row.activeRecipients,
  });
}

async function handlePATCH(request: NextRequest, context: RouteCtx) {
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
    const row = await newsletterService.updateCampaignFromAdmin(
      context.params.id,
      json,
      session.adminId,
      adminClientIp(request),
    );
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true, data: row });
  } catch (e) {
    if (e instanceof NewsletterValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    if (e instanceof Error && e.message === "SENT_LOCKED") {
      return NextResponse.json({ error: "Campaign already sent" }, { status: 400 });
    }
    throw e;
  }
}

async function handleDELETE(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const ok = await newsletterService.deleteCampaignFromAdmin(
      context.params.id,
      session.adminId,
      adminClientIp(request),
    );
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && e.message === "SENDING_LOCKED") {
      return NextResponse.json(
        { error: "Cannot delete while sending" },
        { status: 400 },
      );
    }
    throw e;
  }
}

export const GET = requireAdmin(requirePermission("newsletter", "read")(handleGET));
export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(requirePermission("newsletter", "delete")(handleDELETE));
