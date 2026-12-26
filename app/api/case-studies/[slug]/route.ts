import { NextRequest, NextResponse } from "next/server";

import { caseStudyService, type LocaleCode } from "@/lib/services/case-study.service";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const localeRaw = request.nextUrl.searchParams.get("locale") ?? "az";
  const locale: LocaleCode =
    localeRaw === "en" || localeRaw === "ru" ? localeRaw : "az";
  const result = await caseStudyService.getCaseStudyBySlug(slug, locale);
  if (result.ok === false) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: result.data });
}
