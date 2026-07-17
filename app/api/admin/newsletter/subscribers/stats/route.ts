/**
 * @file route.ts — /api/admin/newsletter/subscribers/stats
 * @description Subscriber aggregate counts for admin dashboard cards.
 *
 * WHY: Isolated lightweight endpoint for sidebar badge + stat cards without full list payload.
 * HOW: `requireAdmin` → `newsletterService.getSubscriberStats`.
 * ALTERNATIVES: Embed in list response (rejected: extra payload on every table refresh).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects none (read-only)
 */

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
