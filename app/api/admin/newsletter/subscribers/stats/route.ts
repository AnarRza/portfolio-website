import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

async function handleGET(_request: NextRequest) {
  const stats = await newsletterService.getSubscriberStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(requirePermission("newsletter", "read")(handleGET));
