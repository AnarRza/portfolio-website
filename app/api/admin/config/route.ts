// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Site-wide marketing toggles (WhatsApp, floating CTA, live-visitors, GA, Yandex) — must not be readable/writable anonymously.
// ⚡ WHY THIS APPROACH: Persists via `configService` (Prisma `SiteConfig`), same store `/api/site-config` reads — a prior file-based store (`lib/site-config.ts` / `data/site-config.json`) meant saves never reappeared on reload.
// 🔄 ALTERNATIVES: Keep the JSON file (rejected: not writable/durable on serverless hosts, and diverged from the DB-backed GET).
// ⚠️  TRADEOFFS: GET now requires login — admin UI must send cookies (fine for staff).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/middleware";
import { requirePermission } from "@/lib/auth/require-permission";
import { getSession } from "@/lib/auth/session";
import { configService } from "@/lib/services/config.service";

const MARKETING_KEYS = [
  "whatsapp",
  "floatingCTA",
  "liveVisitors",
  "googleAnalytics",
  "yandexMetrica",
] as const;

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

/**
 * @security Prevents leaking internal feature flags / integration keys.
 */
async function handleGET(_request: NextRequest) {
  const config = await configService.getSiteConfig();
  return NextResponse.json(config);
}

/**
 * @security Stops outsiders rewriting marketing toggles.
 */
async function handlePOST(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const data = (await request.json()) as Record<string, unknown>;
    const ip = adminClientIp(request);

    for (const key of MARKETING_KEYS) {
      if (data[key] !== undefined) {
        await configService.updateConfig(
          key,
          data[key] as import("@prisma/client").Prisma.InputJsonValue,
          session.adminId,
          ip,
          { group: "marketing", label: `Marketing ${key}`, type: "json" },
        );
      }
    }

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

export const GET = requireAdmin(requirePermission("settings", "read")(handleGET));
export const POST = requireAdmin(requirePermission("settings", "update")(handlePOST));
