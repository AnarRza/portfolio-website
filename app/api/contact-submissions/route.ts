// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Stores PII from contact forms — must never be world-readable.
// ⚡ WHY THIS APPROACH: `requireAdmin` on every method; removed fake `Bearer` checks (token was never validated and often undefined).
// 🔄 ALTERNATIVES: Move submissions to DB with row-level security (rejected: Phase 1 keeps JSON store).
// ⚠️  TRADEOFFS: Still file-based — concurrent writes can race (separate hardening).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth/middleware";

const submissionsPath = path.join(process.cwd(), "data", "contact-submissions.json");

/**
 * @description Lists all contact submissions (admin only).
 * @security Without auth, an attacker downloads every name/email/message (GDPR / reputation disaster).
 */
async function handleGET(_request: NextRequest) {
  try {
    if (!fs.existsSync(submissionsPath)) {
      return NextResponse.json([]);
    }

    const data = fs.readFileSync(submissionsPath, "utf8");
    const submissions = JSON.parse(data);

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
    const { id, status, read } = await request.json();

    if (!fs.existsSync(submissionsPath)) {
      return NextResponse.json(
        { message: "Submissions not found" },
        { status: 404 }
      );
    }

    const data = fs.readFileSync(submissionsPath, "utf8");
    const submissions = JSON.parse(data);

    const index = submissions.findIndex((s: { id: string }) => s.id === id);
    if (index === -1) {
      return NextResponse.json(
        { message: "Submission not found" },
        { status: 404 }
      );
    }

    if (status !== undefined) {
      submissions[index].status = status;
    }
    if (read !== undefined) {
      submissions[index].read = read;
    }

    fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));

    return NextResponse.json({
      message: "Status yeniləndi",
      submission: submissions[index],
    });
  } catch (error) {
    console.error("Contact submission update error:", error);
    return NextResponse.json({ message: "Xəta baş verdi" }, { status: 500 });
  }
}

/**
 * @description Deletes a submission by id.
 * @security Without auth, competitor could wipe your sales inbox JSON (data loss / downtime for marketing ops).
 */
async function handleDELETE(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!fs.existsSync(submissionsPath)) {
      return NextResponse.json(
        { message: "Submissions not found" },
        { status: 404 }
      );
    }

    const data = fs.readFileSync(submissionsPath, "utf8");
    let submissions = JSON.parse(data);

    submissions = submissions.filter((s: { id: string }) => s.id !== id);

    fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));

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
