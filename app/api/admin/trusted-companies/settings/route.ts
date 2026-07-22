/**
 * @file route.ts — /api/admin/trusted-companies/settings
 * @description Read/update the singleton `TrustedSectionSettings` row.
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/trusted-company.service
 * @sideEffects PATCH: Prisma upsert, audit, ISR revalidation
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

async function handleGET() {
  const data = await trustedCompanyService.getSectionSettingsAdmin();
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
    const data = await trustedCompanyService.updateSectionSettingsFromAdmin(
      json,
      session.adminId,
      adminClientIp(request),
    );
    revalidateTrustedCompanySurfaces();
    return NextResponse.json({ ok: true, data });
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

export const GET = requireAdmin(requirePermission("trusted-companies", "read")(handleGET));
export const PATCH = requireAdmin(requirePermission("trusted-companies", "update")(handlePATCH));
