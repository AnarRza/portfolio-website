import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { testimonialService } from "@/lib/services/testimonial.service";

export const runtime = "nodejs";

async function handleGET() {
  const stats = await testimonialService.getTestimonialStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(handleGET);
