/**
 * @file route.ts — /api/admin/leads/stats
 * @description Dashboard counters for the Leads admin page (SSR badge + stat cards).
 *
 * WHY: Small JSON payload avoids shipping full lead rows when only counts are needed.
 * HOW: `requireAdmin` → `contactService.getLeadStats` with parallel Prisma counts.
 * ALTERNATIVES: Materialized view refreshed hourly (rejected: overkill for portfolio traffic).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/contact.service
 * @sideEffects none
 */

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
