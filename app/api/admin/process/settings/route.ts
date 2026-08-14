/**
 * @file route.ts — /api/admin/process/settings
 * @description Read/update the singleton `ProcessSectionSettings` row.
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/process.service
 * @sideEffects PATCH: Prisma upsert, audit, cache tag invalidation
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
  const data = await processService.getSectionSettingsAdmin();
  return NextResponse.json({ data });
}

async function handlePATCH(request: NextRequest) {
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
    const data = await processService.updateSectionSettingsFromAdmin(
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data });
  } catch (e) {
    if (e instanceof ProcessValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    throw e;
  }
}

export const GET = requireAdmin(requirePermission("process", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("process", "update")(handlePATCH));
