// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Stores PII from contact forms — must never be world-readable.
// ⚡ WHY THIS APPROACH: `requireAdmin` on every method; persistence via contactService + DB.
// 🔄 ALTERNATIVES: Row-level security in Postgres (future hardening).
// 🗄️ DATA FLOW: Route → contactService → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import {
  contactService,
  formatSubmissionForAdmin,
} from "@/lib/services/contact.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

/**
 * @description Lists all contact submissions (admin only).
 * @security Without auth, an attacker downloads every name/email/message (GDPR / reputation disaster).
 */
async function handleGET(_request: NextRequest) {
  try {
    const submissions = await contactService.getSubmissionsLegacyForAdmin();
    return NextResponse.json(submissions);
  } catch (error) {
    console.error("Contact submissions read error:", error);
    return NextResponse.json([]);
  }
}

/**
 * @description Updates read/status flags on a submission.
 * @security Prevents outsiders tampering with CRM state or marking leads as "completed" to hide them.
 */
async function handlePATCH(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id, status, read } = await request.json();

    const updated = await contactService.patchSubmissionFromAdmin(
      id,
      { status, read },
      session.adminId,
      adminClientIp(request),
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Submission not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Status yeniləndi",
      submission: formatSubmissionForAdmin(updated),
    });
  } catch (error) {
    console.error("Contact submission update error:", error);
    return NextResponse.json({ message: "Xəta baş verdi" }, { status: 500 });
  }
}

/**
 * @description Deletes a submission by id.
 * @security Without auth, competitor could wipe your sales inbox (data loss / downtime for marketing ops).
 */
async function handleDELETE(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { id } = await request.json();

    const ok = await contactService.deleteSubmissionFromAdmin(
      id,
      session.adminId,
      adminClientIp(request),
    );

    if (!ok) {
      return NextResponse.json(
        { message: "Submission not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Müraciət silindi",
    });
  } catch (error) {
    console.error("Contact submission delete error:", error);
    return NextResponse.json({ message: "Xəta baş verdi" }, { status: 500 });
  }
}

export const GET = requireAdmin(handleGET);
export const PATCH = requireAdmin(handlePATCH);
export const DELETE = requireAdmin(handleDELETE);
