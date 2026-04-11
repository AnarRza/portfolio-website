/**
 * @file route.ts — /api/testimonials/submit
 * @description Public testimonial submission: honeypot, daily IP rate limit, optional reCAPTCHA v3, PENDING row + emails.
 *
 * WHY: Moves pending queue from JSON file into Prisma with the same abuse controls as contact.
 * HOW: Zod → `allowTestimonialSubmit` → `verifyRecaptchaV3` → `testimonialService.submitPublicTestimonial`.
 * ALTERNATIVES: Edge runtime (rejected: align with Node contact route).
 *
 * @dependencies next/server, @/lib/rate-limit/testimonial-submit, @/lib/recaptcha, @/lib/services/testimonial.service, @/lib/utils
 * @sideEffects Prisma insert, audit (`system`), outbound email, in-memory rate limit bucket
 */

import { NextRequest, NextResponse } from "next/server";

import { allowTestimonialSubmit } from "@/lib/rate-limit/testimonial-submit";
import { verifyRecaptchaV3 } from "@/lib/recaptcha";
import {
  testimonialService,
  TestimonialValidationError,
} from "@/lib/services/testimonial.service";
import { getClientIP, getUserAgent } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);

    if (!allowTestimonialSubmit(ip)) {
      return NextResponse.json(
        {
          message:
            "Bu IP-dən gündə çox rəy göndərilib. Zəhmət olmasa sabah yenidən cəhd edin.",
        },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
    }

    const raw =
      body && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : {};

    if (typeof raw.website === "string" && raw.website.trim() !== "") {
      return NextResponse.json(
        { message: "Spam müraciəti bloklandı" },
        { status: 400 },
      );
    }

    const recaptchaToken =
      typeof raw.recaptchaToken === "string" ? raw.recaptchaToken : undefined;
    const captcha = await verifyRecaptchaV3(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json(
        { message: "reCAPTCHA yoxlaması uğursuz oldu" },
        { status: 400 },
      );
    }

    const ua = getUserAgent(request);
    const payload = {
      ...raw,
      userAgent: ua,
    };

    const created = await testimonialService.submitPublicTestimonial(
      payload,
      ip,
    );

    return NextResponse.json(
      {
        message:
          "Rəyiniz qəbul olundu. Moderasiyadan sonra yayımlana bilər.",
        id: created.id,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof TestimonialValidationError) {
      return NextResponse.json(
        {
          message: "Validation xətası",
          issues: error.zodError.flatten(),
        },
        { status: 400 },
      );
    }
    console.error("testimonials submit:", error);
    return NextResponse.json(
      { message: "Gözlənilməz xəta baş verdi." },
      { status: 500 },
    );
  }
}
