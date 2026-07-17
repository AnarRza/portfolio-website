/**
 * @file route.ts — /api/admin/newsletter/subscribers/bulk
 * @description Bulk unsubscribe or bulk delete subscribers.
 *
 * WHY: Table multi-select operations need one audited endpoint.
 * HOW: `requireAdmin` → Zod `{ ids, action }` → `newsletterService.bulkSubscriberAction`.
 * ALTERNATIVES: GraphQL batch mutation (rejected: REST consistency).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service, @/lib/validations/newsletter.schema
 * @sideEffects Prisma writes, audit, revalidate (service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";
import { SubscriberBulkSchema } from "@/lib/validations/newsletter.schema";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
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
  const parsed = SubscriberBulkSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const result = await newsletterService.bulkSubscriberAction(
    parsed.data.ids,
    parsed.data.action,
    session.adminId,
    adminClientIp(request),
  );
  return NextResponse.json({ ok: true, ...result });
}

export const POST = requireAdmin(requirePermission("newsletter", "update")(handlePOST));
