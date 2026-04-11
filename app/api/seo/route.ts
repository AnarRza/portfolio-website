// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Public SEO document consumed by layout / meta (legacy JSON shape).
// ⚡ WHY THIS APPROACH: seoService reads `SeoMeta` row `site` (jsonLd holds full admin blob).
// 🗄️ DATA FLOW: Route → seoService → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextResponse } from "next/server";

import { seoService } from "@/lib/services/seo.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    const seoConfig = await seoService.getSiteSeoDocument();
    return NextResponse.json(seoConfig);
  } catch (error) {
    console.error("Error reading SEO config:", error);
    return NextResponse.json(
      { message: "Failed to load SEO config" },
      { status: 500 },
    );
  }
}
