/**
 * @file route.ts — /api/admin/newsletter/subscribers/export
 * @description CSV export of subscribers with optional status filter.
 *
 * WHY: Marketing ops need portable subscriber dumps matching current filters.
 * HOW: `requireAdmin` → service builds CSV string → `text/csv` response.
 * ALTERNATIVES: XLSX (rejected: extra dependency).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/newsletter.service
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { newsletterService } from "@/lib/services/newsletter.service";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const csv = await newsletterService.exportSubscribersCsv(raw);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-subscribers.csv"`,
    },
  });
}

export const GET = requireAdmin(requirePermission("newsletter", "read")(handleGET));
