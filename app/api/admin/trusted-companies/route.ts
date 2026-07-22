/**
 * @file route.ts — /api/admin/trusted-companies
 * @description List + create for "Trusted by" logos (CRM).
 *
 * WHY: Dedicated Prisma-backed CRUD replaces the old `social_proof` SiteConfig blob.
 * HOW: `requireAdmin` → service list/create → `revalidatePath` on POST.
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/trusted-company.service
 * @sideEffects POST: Prisma insert, audit, ISR revalidation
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
  const data = await trustedCompanyService.getTrustedCompaniesForAdmin();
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
    const row = await trustedCompanyService.createTrustedCompanyFromAdmin(
      json,
      session.adminId,
      adminClientIp(request),
    );
    revalidateTrustedCompanySurfaces();
    return NextResponse.json({ ok: true, data: row }, { status: 201 });
  } catch (e) {
    if (e instanceof TrustedCompanyValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    console.error("admin trusted-companies POST:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const GET = requireAdmin(requirePermission("trusted-companies", "read")(handleGET));
export const POST = requireAdmin(requirePermission("trusted-companies", "create")(handlePOST));
