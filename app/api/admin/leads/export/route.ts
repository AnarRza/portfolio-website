/**
 * @file route.ts — /api/admin/leads/export
 * @description CSV download of leads matching the same filters as the list endpoint.
 *
 * WHY: Marketing exports filtered subsets without exposing PII to the browser bundle.
 * HOW: `requireAdmin` → `contactService.exportLeadsCsv` → `text/csv` + Content-Disposition.
 * ALTERNATIVES: Signed S3 URL async export (rejected: synchronous CSV fits current volume cap).
 *
 * @dependencies next/server, @/lib/auth/middleware, @/lib/services/contact.service
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { contactService } from "@/lib/services/contact.service";

export const runtime = "nodejs";

async function handleGET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const result = await contactService.exportLeadsCsv(raw);
  if (result.ok === false) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return new NextResponse(result.csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${result.filename}"`,
    },
  });
}

export const GET = requireAdmin(requirePermission("leads", "read")(handleGET));
