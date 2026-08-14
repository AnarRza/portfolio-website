/**
 * @file route.ts — /api/admin/process
 * @description List + create for process steps (CRM).
 *
 * WHY: Dedicated Prisma-backed CRUD replaces the old `process.steps` SiteConfig blob
 * (previously read/written straight through `configService` here).
 * HOW: `requireAdmin` → service list/create → `revalidateTag("process")` (done in service layer).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/process.service
 * @sideEffects POST: Prisma insert, audit, cache tag invalidation
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  processService,
  ProcessValidationError,
} from "@/lib/services/process.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET() {
  const data = await processService.getStepsForAdmin();
  return NextResponse.json({ data });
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
    const row = await processService.createStepFromAdmin(
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data: row }, { status: 201 });
  } catch (e) {
    if (e instanceof ProcessValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    console.error("admin process POST:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("process", "read")(handleGET));
export const POST = requireAdmin(requirePermission("process", "create")(handlePOST));
