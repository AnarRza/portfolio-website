// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Public navbar JSON for dynamic header + admin save endpoint.
// ⚡ WHY THIS APPROACH: `requireAdmin` wraps mutating verbs; `PUT` mirrors `POST` for REST clients.
// 🔄 ALTERNATIVES: Only POST (rejected: user explicitly requested PUT coverage).
// 🗄️ DATA FLOW: Route → configService → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/middleware";
import { configService } from "@/lib/services/config.service";

export const runtime = "nodejs";

export async function GET() {
  try {
    const config = await configService.getNavbarDocumentJson();
    return NextResponse.json(config);
  } catch (error) {
    console.error("Failed to read navbar config:", error);

    return NextResponse.json({
      brand: { az: "Portfolio", en: "Portfolio", ru: "Портфолио" },
      menuItems: [],
      cta: {
        text: { az: "İşə başlayaq", en: "Get Started", ru: "Начать" },
        href: "/contact",
        enabled: true,
      },
    });
  }
}

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

/**
 * @security Stops phishers redirecting "Contact" to a malicious domain from your trusted brand header.
 */
async function handleWrite(request: NextRequest) {
  try {
    const session = await getSession(request);
    if (!session?.adminId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    await configService.saveNavbarDocumentFromAdmin(
      body,
      session.adminId,
      adminClientIp(request),
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save navbar config:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export const POST = requireAdmin(handleWrite);
export const PUT = requireAdmin(handleWrite);
