// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Public navbar JSON for future dynamic header + admin save endpoint.
// ⚡ WHY THIS APPROACH: `requireAdmin` wraps mutating verbs; `PUT` mirrors `POST` for REST clients.
// 🔄 ALTERNATIVES: Only POST (rejected: user explicitly requested PUT coverage).
// ⚠️  TRADEOFFS: File write still has TOCTOU races under load.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth/middleware";

const CONFIG_FILE = path.join(process.cwd(), "data", "navbar-config.json");

export async function GET() {
  try {
    const fileContents = await fs.readFile(CONFIG_FILE, "utf8");
    const config = JSON.parse(fileContents);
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

/**
 * @security Stops phishers redirecting "Contact" to a malicious domain from your trusted brand header.
 */
async function handleWrite(request: NextRequest) {
  try {
    const body = await request.json();

    const dataDir = path.join(process.cwd(), "data");
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }

    await fs.writeFile(CONFIG_FILE, JSON.stringify(body, null, 2), "utf8");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save navbar config:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export const POST = requireAdmin(handleWrite);
export const PUT = requireAdmin(handleWrite);
