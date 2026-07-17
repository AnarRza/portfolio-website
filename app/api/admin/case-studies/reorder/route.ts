/**
 * @file route.ts — /api/admin/case-studies/reorder
 * @description Persist manual ordering for case studies (admin drag result).
 *
 * WHY: Matches testimonial reorder route; keeps sort indices in Prisma.
 * HOW: `requireAdmin` → session → `reorderCaseStudies` → audit + revalidate in service.
 * ALTERNATIVES: Lexorank strings (rejected: integer order matches testimonials).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/case-study.service
 * @sideEffects Prisma updates, audit, ISR revalidation
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  caseStudyService,
  CaseStudyValidationError,
} from "@/lib/services/case-study.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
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
    await caseStudyService.reorderCaseStudies(
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof CaseStudyValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    console.error("admin case-studies reorder:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const POST = requireAdmin(requirePermission("case-studies", "create")(handlePOST));
