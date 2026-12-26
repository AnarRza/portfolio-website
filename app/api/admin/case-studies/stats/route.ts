import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { caseStudyService } from "@/lib/services/case-study.service";

export const runtime = "nodejs";

async function handleGET() {
  const stats = await caseStudyService.getCaseStudyStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(handleGET);
