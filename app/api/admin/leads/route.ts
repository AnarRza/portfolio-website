/**
 * @file route.ts — /api/admin/leads
 * @description Paginated, filterable lead list for the CRM admin UI.
 *
 * WHY: Separates read-heavy list from detail/mutation routes for caching and simpler RBAC tests.
 * HOW: `requireAdmin` → `leadFilterQuerySchema.safeParse` → `contactService.getLeadsForAdmin`.
 * ALTERNATIVES: GraphQL single endpoint (rejected: REST matches existing admin API style).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/contact.service, @/lib/validations/lead.schema
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { contactService } from "@/lib/services/contact.service";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await contactService.getLeadsForAdmin(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({
    data: result.data,
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
  });
}

export const GET = requireAdmin(requirePermission("leads", "read")(handleGET));
