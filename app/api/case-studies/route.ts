/**
 * @file route.ts — /api/case-studies
 * @description Public, paginated list of published case studies with filter metadata.
 *
 * WHY: Headless consumers + future client “load more” without exposing drafts.
 * HOW: Querystring → `publicCaseStudyListQuerySchema` → `getPublishedCaseStudies`.
 * ALTERNATIVES: Server Components only (rejected: API matches task spec + reuse in tests).
 *
 * @dependencies next/server, @/lib/services/case-study.service
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { caseStudyService } from "@/lib/services/case-study.service";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await caseStudyService.getPublishedCaseStudies(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    data: result.data,
    nextCursor: result.nextCursor,
    filterOptions: result.filterOptions,
  });
}
