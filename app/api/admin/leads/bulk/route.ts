/**
 * @file route.ts — /api/admin/leads/bulk
 * @description Bulk archive / hard-delete / mark-read for selected lead IDs.
 *
 * WHY: One round-trip for table multi-select vs N sequential PATCH calls.
 * HOW: Zod `leadBulkActionSchema.parse` → `contactService.processBulkAction` → `revalidatePath` all locales.
 * ALTERNATIVES: Temporal workflow with idempotency keys (rejected: not needed at this scale).
 *
 * @dependencies next/server, next/cache, @/lib/auth/*, @/lib/services/contact.service, @/lib/validations/lead.schema
 * @sideEffects Prisma writes, audit log, ISR revalidation
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { contactService } from "@/lib/services/contact.service";
import { leadBulkActionSchema } from "@/lib/validations/lead.schema";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

function revalidateLeadsPages(): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/leads`);
  }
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

  const parsed = leadBulkActionSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { affected } = await contactService.processBulkAction(
    parsed.data.ids,
    parsed.data.action,
    session.adminId,
    adminClientIp(request),
  );

  revalidateLeadsPages();
  return NextResponse.json({ ok: true, affected });
}

export const POST = requireAdmin(requirePermission("leads", "update")(handlePOST));
