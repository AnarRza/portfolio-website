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
