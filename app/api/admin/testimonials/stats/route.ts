/**
 * @file route.ts — /api/admin/testimonials/stats
 * @description Aggregate testimonial counts for admin dashboard cards + sidebar badge.
 *
 * WHY: Small dedicated endpoint avoids over-fetching full lists.
 * HOW: `requireAdmin` → `testimonialService.getTestimonialStats`.
 * ALTERNATIVES: Embed stats in list response (rejected: badge + cards want cheap polling).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/testimonial.service
 * @sideEffects none (read-only)
 */

import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { testimonialService } from "@/lib/services/testimonial.service";

export const runtime = "nodejs";

async function handleGET() {
  const stats = await testimonialService.getTestimonialStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(handleGET);
