/**
 * @file route.ts — /api/admin/media/bulk
 * @description Bulk delete many media files (parallel Storage removal + single Prisma deleteMany).
 *
 * WHY: Admin grid multi-select actions must not N+1 the API with sequential DELETEs.
 * HOW: `requireAdmin` → Zod `{ ids }` → `mediaService.bulkDeleteMedia` (Promise.all Storage via batched `remove`).
 * ALTERNATIVES: Synchronous sequential deletes (rejected: slow for large selections).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, zod, @/lib/services/media.service
 * @sideEffects Storage delete, Prisma deleteMany, audit, revalidatePath
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { mediaBulkDeleteBodySchema } from "@/lib/validations/media.schema";
import { mediaService } from "@/lib/services/media.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleDELETE(request: NextRequest) {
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

  const parsed = mediaBulkDeleteBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const deleted = await mediaService.bulkDeleteMedia(
    parsed.data.ids,
    session.adminId,
    adminClientIp(request),
  );
  return NextResponse.json({ ok: true, deleted });
}

export const DELETE = requireAdmin(requirePermission("media", "delete")(handleDELETE));
