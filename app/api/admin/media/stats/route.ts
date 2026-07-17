/**
 * @file route.ts — /api/admin/media/stats
 * @description Aggregate counts for the Media Library stat bar (total files, bytes, this month, per-folder badges).
 *
 * WHY: Dashboard-style metrics without loading the full media grid.
 * HOW: `requireAdmin` → `mediaService.getMediaStats()`.
 * ALTERNATIVES: Client-side aggregation (rejected: wasteful for large libraries).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/media.service
 * @sideEffects none
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { mediaService } from "@/lib/services/media.service";

export const runtime = "nodejs";

async function handleGET(_request: NextRequest) {
  const stats = await mediaService.getMediaStats();
  return NextResponse.json({
    totalCount: stats.totalCount,
    totalSize: stats.totalSize,
    thisMonth: stats.thisMonth,
    folderCounts: stats.folderCounts,
  });
}

export const GET = requireAdmin(requirePermission("media", "read")(handleGET));
