/**
 * @file route.ts — /api/admin/trusted-companies/[id]
 * @description Single trusted-company read, partial update, delete.
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/trusted-company.service
 * @sideEffects Prisma writes on PATCH/DELETE, audit, ISR revalidation
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  trustedCompanyService,
  TrustedCompanyValidationError,
} from "@/lib/services/trusted-company.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

function revalidateTrustedCompanySurfaces(): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/trusted-companies`);
    revalidatePath(`/${loc}`);
  }
}

type RouteCtx = { params: { id: string } };

async function handleGET(_request: NextRequest, context: RouteCtx) {
  const { id } = context.params;
  const row = await trustedCompanyService.getTrustedCompanyByIdAdmin(id);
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
    const row = await trustedCompanyService.updateTrustedCompanyFromAdmin(
      id,
      json,
      session.adminId,
      adminClientIp(request),
    );
    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidateTrustedCompanySurfaces();
    return NextResponse.json({ ok: true, data: row });
  } catch (e) {
    if (e instanceof TrustedCompanyValidationError) {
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
  const ok = await trustedCompanyService.deleteTrustedCompanyFromAdmin(
    id,
    session.adminId,
    adminClientIp(request),
  );
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  revalidateTrustedCompanySurfaces();
  return NextResponse.json({ ok: true });
}

export const GET = requireAdmin(requirePermission("trusted-companies", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("trusted-companies", "update")(handlePATCH));
export const DELETE = requireAdmin(requirePermission("trusted-companies", "delete")(handleDELETE));
