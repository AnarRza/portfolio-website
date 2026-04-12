/**
 * @file route.ts — /api/testimonials
 * @description Public testimonials payload: SiteConfig meta + Prisma APPROVED rows (optional `featuredOnly`).
 *
 * WHY: Home + `/testimonials` share one JSON shape; replaces flat-file fallback.
 * HOW: Read `testimonials.meta` → map DB rows to legacy card objects for existing section.
 * ALTERNATIVES: Per-locale API (rejected: client already uses `next-intl` for copy).
 *
 * @dependencies next/server, @/lib/services/config.service, @/lib/services/testimonial.service
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { configService } from "@/lib/services/config.service";
import { testimonialService } from "@/lib/services/testimonial.service";

export const runtime = "nodejs";

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export async function GET(request: NextRequest) {
  const featuredOnly =
    request.nextUrl.searchParams.get("featuredOnly") === "true";

  try {
    const meta = await configService.getConfigValue("testimonials.meta");
    const m = isRecord(meta) ? meta : {};
    const displayMode = m.displayMode === "grid" ? "grid" : "carousel";

    const testimonials = await testimonialService.getPublicLegacyItems(
      featuredOnly,
    );

    return NextResponse.json({
      title: m.title,
      subtitle: m.subtitle,
      showRating: typeof m.showRating === "boolean" ? m.showRating : true,
      showCompany: m.showCompany ?? true,
      showAvatar: m.showAvatar ?? true,
      displayMode,
      testimonials,
    });
  } catch (e) {
    console.error("testimonials GET:", e);
    return NextResponse.json(
      {
        title: { az: "Müştəri Rəyləri", en: "Testimonials", ru: "Отзывы" },
        subtitle: {},
        showRating: true,
        showCompany: true,
        showAvatar: true,
        displayMode: "carousel",
        testimonials: [],
      },
      { status: 200 },
    );
  }
}
