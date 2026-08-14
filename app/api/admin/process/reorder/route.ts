/**
 * @file route.ts — /api/admin/process/reorder
 * @description Persists sorted order for all process steps; step numbers are derived from position.
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/process.service
 * @sideEffects Prisma updates, audit, cache tag invalidation
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { processService } from "@/lib/services/process.service";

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

  const result = await processService.reorderSteps(
    json,
    session.adminId,
    adminClientIp(request),
  );
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export const POST = requireAdmin(requirePermission("process", "update")(handlePOST));
