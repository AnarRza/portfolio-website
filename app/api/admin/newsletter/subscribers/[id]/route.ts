/**
 * @file route.ts — /api/admin/newsletter/subscribers/[id]
 * @description Update subscriber status or hard-delete a subscriber row.
 *
 * WHY: Row actions in admin table + GDPR deletion.
 * HOW: `requireAdmin` → Zod PATCH body → service → audit inside service paths.
 * ALTERNATIVES: Soft-delete flag (rejected: explicit DELETE matches spec).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service, @/lib/validations/newsletter.schema
 * @sideEffects Prisma writes, audit, revalidate (service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";
import { SubscriberPatchSchema } from "@/lib/validations/newsletter.schema";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

type RouteCtx = { params: { id: string } };

async function handlePATCH(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = context.params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = SubscriberPatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const row = await newsletterService.patchSubscriberStatus(
    id,
    parsed.data.status,
    session.adminId,
    adminClientIp(request),
  );
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, data: row });
}

async function handleDELETE(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = context.params;
  const ok = await newsletterService.deleteSubscriber(
    id,
    session.adminId,
    adminClientIp(request),
  );
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(requirePermission("newsletter", "delete")(handleDELETE));
