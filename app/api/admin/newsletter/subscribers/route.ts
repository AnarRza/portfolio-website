/**
 * @file route.ts — /api/admin/newsletter/subscribers
 * @description Paginated subscriber list and CSV import (multipart).
 *
 * WHY: Primary admin surface for subscriber CRM + bulk import.
 * HOW: GET query → service; POST `multipart/form-data` → `file` text → `importSubscribersCsv` + audit.
 * ALTERNATIVES: Presigned S3 import (rejected: overkill).
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects POST: Prisma writes, audit, `revalidatePath` (inside service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await newsletterService.getSubscribers(raw);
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

  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Expected multipart field `file`" }, { status: 400 });
  }
  const text = await (file as File).text();
  const summary = await newsletterService.importSubscribersCsv(
    text,
    session.adminId,
    adminClientIp(request),
  );
  return NextResponse.json({ ok: true, ...summary });
}

export const GET = requireAdmin(requirePermission("newsletter", "read")(handleGET));
export const POST = requireAdmin(requirePermission("newsletter", "update")(handlePOST));
