/**
 * @file route.ts — /api/admin/case-studies/stats
 * @description Aggregate counts for case study CRM stat cards.
 *
 * WHY: Small dedicated endpoint keeps list payloads lean and matches testimonials stats.
 * HOW: `requireAdmin` → `caseStudyService.getCaseStudyStats`.
 * ALTERNATIVES: Inline counts on list response (rejected: extra joins on every list fetch).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/case-study.service
 * @sideEffects none (read-only)
 */

import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { caseStudyService } from "@/lib/services/case-study.service";

export const runtime = "nodejs";

async function handleGET() {
  const stats = await caseStudyService.getCaseStudyStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(handleGET);
