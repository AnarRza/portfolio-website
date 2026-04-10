// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Site-wide JSON config — must not be readable/writable anonymously.
// ⚡ WHY THIS APPROACH: `requireAdmin` replaces the broken `if (!session)` check (session object was always truthy).
// 🔄 ALTERNATIVES: Store config in DB with ACL (rejected: Phase 1).
// ⚠️  TRADEOFFS: GET now requires login — admin UI must send cookies (fine for staff).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { getSiteConfig, updateSiteConfig } from "@/lib/site-config";
import { requireAdmin } from "@/lib/auth/middleware";

/**
 * @security Prevents leaking internal feature flags / integration keys if ever added to `site-config.json`.
 */
async function handleGET(_request: NextRequest) {
  const config = getSiteConfig();
  return NextResponse.json(config);
}

/**
 * @security Stops outsiders rewriting marketing toggles or breaking the homepage via JSON corruption.
 */
async function handlePOST(request: NextRequest) {
  try {
    const data = await request.json();
    updateSiteConfig(data);

    return NextResponse.json({
      success: true,
      message: "Configuration updated",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update configuration" },
      { status: 500 }
    );
  }
}

export const GET = requireAdmin(handleGET);
export const POST = requireAdmin(handlePOST);
