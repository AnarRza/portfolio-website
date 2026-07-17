/**
 * @file route.ts — /api/admin/newsletter/campaigns/[id]/test
 * @description Sends a one-off preview email to the admin/test inbox.
 *
 * WHY: Validates Resend + HTML rendering before blasting subscribers.
 * HOW: `requireAdmin` → optional `email` in JSON → `sendTestCampaignEmail`.
 * ALTERNATIVES: Litmus integration (rejected: not requested).
 *
 * @dependencies next/server, @/lib/auth/session, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects outbound email, audit
 */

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
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    json = {};
  }
  const result = await newsletterService.sendTestCampaignEmail(
    context.params.id,
    session.adminId,
    json,
    adminClientIp(request),
  );
  if (result.ok === false) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export const POST = requireAdmin(requirePermission("newsletter", "update")(handlePOST));
