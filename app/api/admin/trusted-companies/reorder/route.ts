/**
 * @file route.ts — /api/admin/trusted-companies/reorder
 * @description Persists drag-sorted order for all trusted companies.
 *
 * WHY: Public home surface reads `sortOrder` for stable ordering.
 * HOW: `requireAdmin` → Zod `{ ids }` → service validates full id set → Prisma transaction.
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/trusted-company.service
 * @sideEffects Prisma updates, audit, ISR revalidation
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { trustedCompanyService } from "@/lib/services/trusted-company.service";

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

  const result = await trustedCompanyService.reorderTrustedCompanies(
    json,
    session.adminId,
    adminClientIp(request),
  );
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  revalidateTrustedCompanySurfaces();
  return NextResponse.json({ ok: true });
}

export const POST = requireAdmin(requirePermission("trusted-companies", "update")(handlePOST));
