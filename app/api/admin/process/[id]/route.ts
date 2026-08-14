/**
 * @file route.ts — /api/admin/process/[id]
 * @description Single process-step read, partial update, delete.
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/process.service
 * @sideEffects Prisma writes on PATCH/DELETE, audit, cache tag invalidation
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

type RouteCtx = { params: { id: string } };

async function handleGET(_request: NextRequest, context: RouteCtx) {
  const { id } = context.params;
  const row = await processService.getStepByIdAdmin(id);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ data: row });
}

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

  try {
    const row = await processService.updateStepFromAdmin(
      id,
      json,
      session.adminId,
      adminClientIp(request),
    );
    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, data: row });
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

async function handleDELETE(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = context.params;
  const ok = await processService.deleteStepFromAdmin(
    id,
    session.adminId,
    adminClientIp(request),
  );
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export const GET = requireAdmin(requirePermission("process", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("process", "update")(handlePATCH));
export const DELETE = requireAdmin(requirePermission("process", "delete")(handleDELETE));
