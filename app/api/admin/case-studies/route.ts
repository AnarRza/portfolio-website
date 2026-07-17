/**
 * @file route.ts — /api/admin/case-studies
 * @description Paginated case study list and create endpoint.
 *
 * WHY: Mirrors testimonial/blog admin REST style with `requireAdmin` + Zod + service.
 * HOW: GET query → `getCaseStudiesForAdmin`; POST body → `createCaseStudy` + audit inside service.
 * ALTERNATIVES: tRPC (rejected: not used elsewhere in repo).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/case-study.service
 * @sideEffects POST: Prisma insert, audit, ISR revalidation (via service)
 */

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  caseStudyService,
  CaseStudyValidationError,
  DuplicateCaseStudySlugError,
} from "@/lib/services/case-study.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await caseStudyService.getCaseStudiesForAdmin(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    data: result.data,
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
  });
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
    const row = await caseStudyService.createCaseStudy(
      json,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ ok: true, data: row }, { status: 201 });
  } catch (e) {
    if (e instanceof CaseStudyValidationError) {
      return NextResponse.json(
        { error: "Invalid body", issues: e.zodError.flatten() },
        { status: 400 },
      );
    }
    if (e instanceof DuplicateCaseStudySlugError) {
      return NextResponse.json({ error: e.message }, { status: 409 });
    }
    console.error("admin case-studies POST:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export const GET = requireAdmin(handleGET);
export const POST = requireAdmin(requirePermission("case-studies", "create")(handlePOST));
