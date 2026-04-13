/**
 * @file route.ts — /api/footer-config
 * @description Public localized footer payload (replaces legacy JSON file writes).
 *
 * WHY: Footer is dynamic per locale and must stay cacheable separately from admin.
 * HOW: `?locale=` → `navFooterService.getFooterForPublicAsync`.
 * ALTERNATIVES: Continue `fs.readFile` (rejected: Prisma is source of truth now).
 *
 * @dependencies next/server, @/lib/services/nav-footer.service, @/i18n
 * @sideEffects none (read-only)
 */

import { NextRequest, NextResponse } from "next/server";

import { locales } from "@/i18n";
import { navFooterService } from "@/lib/services/nav-footer.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeLocale(raw: string | null): string {
  const v = (raw ?? "az").toLowerCase();
  return (locales as readonly string[]).includes(v) ? v : "az";
}

export async function GET(request: NextRequest) {
  try {
    const locale = normalizeLocale(request.nextUrl.searchParams.get("locale"));
    const data = await navFooterService.getFooterForPublicAsync(locale);
    return NextResponse.json(data);
  } catch (error) {
    console.error("footer-config GET failed", error);
    return NextResponse.json({ error: "Failed to load footer" }, { status: 500 });
  }
}
