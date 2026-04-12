/**
 * @file route.ts — /api/contact
 * @description Public contact form endpoint: honeypot, hourly rate limit, optional reCAPTCHA v3, DB persist, emails.
 *
 * WHY: Keeps marketing site submissions out of flat JSON files and aligns with CRM `ContactSubmission` rows.
 * HOW: FormData → Zod (`contactFormSchema`) → `contactService.submitContact` → Resend (staff + thank-you).
 * ALTERNATIVES: Edge runtime (rejected: file size + crypto hashing tested on Node).
 *
 * @dependencies next/server, @/lib/services/contact.service, @/lib/rate-limit/contact-submission, @/lib/recaptcha, @/lib/utils
 * @sideEffects Prisma insert, outbound email, in-memory rate limit bucket
 */

import { NextRequest, NextResponse } from "next/server";

import { allowContactSubmission } from "@/lib/rate-limit/contact-submission";
import { verifyRecaptchaV3 } from "@/lib/recaptcha";
import {
  contactService,
  ContactValidationError,
} from "@/lib/services/contact.service";
import { formDataToObject, getClientIP, getUserAgent } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const userAgent = getUserAgent(request);

    if (!allowContactSubmission(ip)) {
      return NextResponse.json(
        {
          message:
            "Bu IP-dən saatda çox sorğu göndərilib. Zəhmət olmasa bir az sonra yenidən cəhd edin.",
        },
        { status: 429 },
      );
    }

    const formData = await request.formData();
    const rawData = formDataToObject(formData);

    if (
      typeof rawData.website === "string" &&
      rawData.website.trim() !== ""
    ) {
      return NextResponse.json(
        { message: "Spam müraciəti bloklandı" },
        { status: 400 },
      );
    }

    if (typeof rawData.formStart === "string" && rawData.formStart.length > 0) {
      const formStartTime = parseInt(rawData.formStart, 10);
      const currentTime = Date.now();
      const minDuration = 3000;
      if (
        !Number.isNaN(formStartTime) &&
        currentTime - formStartTime < minDuration
      ) {
        return NextResponse.json(
          {
            message:
              "Form çox tez göndərildi. Zəhmət olmasa bir neçə saniyə gözləyin.",
          },
          { status: 400 },
        );
      }
    }

    const recaptchaToken =
      typeof rawData.recaptchaToken === "string"
        ? rawData.recaptchaToken
        : undefined;
    const captcha = await verifyRecaptchaV3(recaptchaToken, ip);
    if (!captcha.ok) {
      return NextResponse.json(
        { message: "reCAPTCHA yoxlaması uğursuz oldu" },
        { status: 400 },
      );
    }

    if (rawData.attachment instanceof File) {
      const allowedTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      if (!allowedTypes.includes(rawData.attachment.type)) {
        return NextResponse.json(
          { message: "Yalnız PDF və DOCX faylları qəbul edilir" },
          { status: 400 },
        );
      }
      const maxSize = 5 * 1024 * 1024;
      if (rawData.attachment.size > maxSize) {
        return NextResponse.json(
          { message: "Fayl ölçüsü maksimum 5MB ola bilər" },
          { status: 400 },
        );
      }
    }

    const submission = await contactService.submitContact(
      {
        ...rawData,
        ip,
        userAgent,
        timestamp: new Date().toISOString(),
      },
      ip,
    );

    return NextResponse.json(
      {
        message: "Müraciətiniz uğurla qəbul edildi",
        id: submission.id,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ContactValidationError) {
      return NextResponse.json(
        {
          message: "Validation xətası",
          issues: error.zodError.flatten(),
        },
        { status: 400 },
      );
    }
    console.error("Contact API error:", error);
    return NextResponse.json(
      { message: "Gözlənilməz xəta baş verdi. Zəhmət olmasa yenidən cəhd edin." },
      { status: 500 },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
