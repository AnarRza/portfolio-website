/**
 * @file route.ts — /api/admin/testimonials/meta
 * @description Updates `testimonials.meta` SiteConfig JSON (e.g. `displayMode`).
 *
 * WHY: Keeps presentation flags in existing config store + audit trail (`CONFIG_UPDATE`).
 * HOW: `requireAdmin` → Zod → merge into current meta → `configService.updateConfig`.
 * ALTERNATIVES: Dedicated DB column on singleton row (rejected: meta JSON already used by public API).
 *
 * @dependencies next/server, next/cache, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/config.service, @/lib/validations/testimonial.schema
 * @sideEffects SiteConfig write, audit, ISR revalidation
 */

import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { configService } from "@/lib/services/config.service";
import { testimonialDisplayModeSchema } from "@/lib/validations/testimonial.schema";

export const runtime = "nodejs";

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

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

  const parsed = testimonialDisplayModeSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const cur = await configService.getConfigValue("testimonials.meta");
  const base = isRecord(cur) ? cur : {};
  const next = { ...base, displayMode: parsed.data.displayMode };

  await configService.updateConfig(
    "testimonials.meta",
    next as Prisma.InputJsonValue,
    session.adminId,
    adminClientIp(request),
    {
      group: "testimonials",
      label: "Testimonials meta",
      type: "json",
    },
  );

  revalidateTestimonialSurfaces();
  return NextResponse.json({ ok: true, displayMode: parsed.data.displayMode });
}

export const PATCH = requireAdmin(handlePATCH);
