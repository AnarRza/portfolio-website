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
