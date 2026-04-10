// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Footer links / legal text served to every page — mutations must be staff-only.
// ⚡ WHY THIS APPROACH: Same as navbar — `requireAdmin` on POST/PUT.
// 🔄 ALTERNATIVES: CMS webhook only (rejected: current admin UI writes here).
// ⚠️  TRADEOFFS: JSON on disk — serverless persistence caveats remain.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth/middleware";

const CONFIG_FILE = path.join(process.cwd(), "data", "footer-config.json");

export async function GET() {
  try {
    const fileContents = await fs.readFile(CONFIG_FILE, "utf8");
    const config = JSON.parse(fileContents);
    return NextResponse.json(config);
  } catch (error) {
    console.error("Failed to read footer config:", error);
    return NextResponse.json({ error: "Failed to load config" }, { status: 500 });
  }
}

/**
 * @security Prevents injecting scam phone numbers or malware links into sitewide footer.
 */
async function handleWrite(request: NextRequest) {
  try {
    const body = await request.json();

    await fs.writeFile(CONFIG_FILE, JSON.stringify(body, null, 2), "utf8");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save footer config:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export const POST = requireAdmin(handleWrite);
export const PUT = requireAdmin(handleWrite);
