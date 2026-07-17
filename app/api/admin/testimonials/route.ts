/**
 * @file route.ts — /api/admin/testimonials
 * @description Paginated testimonial list and manual create (CRM).
 *
 * WHY: Replaces legacy JSON file admin surface with Prisma-backed rows + Zod validation.
 * HOW: `requireAdmin` → service list/create → `revalidatePath` on POST.
 * ALTERNATIVES: Single GraphQL admin (rejected: REST matches repo).
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/testimonial.service
 * @sideEffects POST: Prisma insert, audit, ISR revalidation
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  testimonialService,
  TestimonialValidationError,
} from "@/lib/services/testimonial.service";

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

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await testimonialService.getTestimonialsForAdmin(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    data: result.data,
    total: result.total,
    page: result.page,
  });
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
    const row = await testimonialService.createTestimonialFromAdmin(
      json,
      session.adminId,
      adminClientIp(request),
    );
    revalidateTestimonialSurfaces();
    return NextResponse.json({ ok: true, data: row }, { status: 201 });
  } catch (e) {
    if (e instanceof TestimonialValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    console.error("admin testimonials POST:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const GET = requireAdmin(handleGET);
export const POST = requireAdmin(requirePermission("testimonials", "create")(handlePOST));
