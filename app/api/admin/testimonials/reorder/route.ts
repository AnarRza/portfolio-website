/**
 * @file route.ts — /api/admin/testimonials/reorder
 * @description Persists drag-sorted order for all APPROVED testimonials.
 *
 * WHY: Public/home surfaces read `sortOrder` for stable ordering.
 * HOW: `requireAdmin` → Zod `{ ids }` → service validates full approved set → Prisma transaction.
 * ALTERNATIVES: Lexorank strings (rejected: integer order is enough at this scale).
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/testimonial.service
 * @sideEffects Prisma updates, audit, ISR revalidation
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { testimonialService } from "@/lib/services/testimonial.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

function revalidateTestimonialSurfaces(): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/testimonials`);
    revalidatePath(`/${loc}/testimonials`);
    revalidatePath(`/${loc}/testimonials/submit`);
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

  const result = await testimonialService.reorderApprovedTestimonials(
    json,
    session.adminId,
    adminClientIp(request),
  );
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  revalidateTestimonialSurfaces();
  return NextResponse.json({ ok: true });
}

export const POST = requireAdmin(requirePermission("testimonials", "create")(handlePOST));
