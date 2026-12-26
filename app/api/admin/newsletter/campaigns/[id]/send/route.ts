import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

type RouteCtx = { params: { id: string } };

async function handlePOST(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await newsletterService.processCampaignSendBatch(
    context.params.id,
    session.adminId,
    adminClientIp(request),
  );
  if (result.ok === false) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }
  return NextResponse.json({
    ok: true,
    sentCount: result.sentCount,
    total: result.total,
    done: result.done,
  });
}

export const POST = requireAdmin(requirePermission("newsletter", "update")(handlePOST));
