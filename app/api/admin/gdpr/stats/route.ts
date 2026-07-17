/**
 * @file route.ts — /api/admin/gdpr/stats
 * @description Aggregate consent statistics for GDPR admin dashboard.
 *
 * WHY: Cheap derived metrics without client-side scanning of full logs.
 * HOW: `requireAdmin` → `gdprService.getConsentStats`.
 * ALTERNATIVES: Materialized view (rejected: overkill for portfolio traffic).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/gdpr.service
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { gdprService } from "@/lib/services/gdpr.service";

export const runtime = "nodejs";

async function handleGET(_request: NextRequest) {
  const stats = await gdprService.getConsentStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
