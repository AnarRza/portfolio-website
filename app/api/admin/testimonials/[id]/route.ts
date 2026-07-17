/**
 * @file route.ts — /api/admin/testimonials/[id]
 * @description Single testimonial read, partial update, approve/reject/toggleFeatured, delete.
 *
 * WHY: Matches CRM row + drawer patterns; keeps mutations auditable.
 * HOW: `requireAdmin` → Zod union (action vs fields) → service → `revalidatePath`.
 * ALTERNATIVES: RPC-style POST per action (rejected: PATCH body union is fewer routes).
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/testimonial.service, @/lib/validations/testimonial.schema
 * @sideEffects Prisma writes on PATCH/DELETE, audit, ISR revalidation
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
import { testimonialPatchActionSchema } from "@/lib/validations/testimonial.schema";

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

type RouteCtx = { params: { id: string } };

async function handleGET(_request: NextRequest, context: RouteCtx) {
  const { id } = context.params;
  const row = await testimonialService.getTestimonialByIdAdmin(id);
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

  const actionParsed = testimonialPatchActionSchema.safeParse(json);
  if (!actionParsed.success && session.role === "EDITOR") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (actionParsed.success) {
    const ip = adminClientIp(request);
    let row = null;
    if (actionParsed.data.action === "approve") {
      row = await testimonialService.approveTestimonial(
        id,
        session.adminId,
        ip,
      );
    } else if (actionParsed.data.action === "reject") {
      row = await testimonialService.rejectTestimonial(
        id,
        session.adminId,
        ip,
      );
    } else {
      row = await testimonialService.toggleFeaturedTestimonial(
        id,
        session.adminId,
        ip,
      );
    }
    if (!row) {
      return NextResponse.json({ error: "Not found or invalid transition" }, { status: 400 });
    }
    revalidateTestimonialSurfaces();
    return NextResponse.json({ ok: true, data: row });
  }

  try {
    const row = await testimonialService.updateTestimonialFromAdmin(
      id,
      json,
      session.adminId,
      adminClientIp(request),
    );
    if (!row) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    revalidateTestimonialSurfaces();
    return NextResponse.json({ ok: true, data: row });
  } catch (e) {
    if (e instanceof TestimonialValidationError) {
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
  const ok = await testimonialService.deleteTestimonialFromAdmin(
    id,
    session.adminId,
    adminClientIp(request),
  );
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  revalidateTestimonialSurfaces();
  return NextResponse.json({ ok: true });
}

export const GET = requireAdmin(handleGET);
export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(requirePermission("testimonials", "delete")(handleDELETE));
