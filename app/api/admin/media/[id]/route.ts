/**
 * @file route.ts — /api/admin/media/[id]
 * @description Single media asset read, metadata patch, and delete (Storage + DB).
 *
 * WHY: Slide-over panel + inline alt text / folder moves without reloading the grid.
 * HOW: `requireAdmin` → session on writes → Zod PATCH → `mediaService` (audit + revalidate inside service).
 * ALTERNATIVES: GraphQL node (rejected: REST matches the rest of admin APIs).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/media.service
 * @sideEffects PATCH/DELETE: Prisma + Storage + audit + revalidatePath
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  mediaService,
  MediaValidationError,
} from "@/lib/services/media.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const row = await mediaService.getMediaById(id);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: row.file, usage: row.usage });
}

async function handlePATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  try {
    const dto = await mediaService.updateMedia(
      id,
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data: dto });
  } catch (e) {
    if (e instanceof MediaValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    if (e instanceof Error && e.message === "Not found") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

async function handleDELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    await mediaService.deleteMedia(id, session.adminId, adminClientIp(request));
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && e.message === "Not found") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("media", "read")(handleGET));
export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(requirePermission("media", "delete")(handleDELETE));
