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
