import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { contactService } from "@/lib/services/contact.service";

export const runtime = "nodejs";

async function handleGET(_request: NextRequest) {
  const stats = await contactService.getLeadStats();
  return NextResponse.json(stats);
}

export const GET = requireAdmin(requirePermission("leads", "read")(handleGET));
