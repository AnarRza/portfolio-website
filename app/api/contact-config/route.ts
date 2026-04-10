// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Contact section copy/styling — POST previously accepted any `Bearer ` string (no token validation).
// ⚡ WHY THIS APPROACH: `requireAdmin` on POST; public GET for marketing page rendering.
// 🔄 ALTERNATIVES: Embed contact copy only in CMS (rejected: current JSON workflow).
// ⚠️  TRADEOFFS: GET remains public by design — do not put secrets in this JSON.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { requireAdmin } from "@/lib/auth/middleware";

const configPath = path.join(process.cwd(), "data", "contact-config.json");

export async function GET() {
  try {
    const data = fs.readFileSync(configPath, "utf8");
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    console.error("Contact config read error:", error);

    return NextResponse.json({
      hero: {
        title: {
          az: "Mənimlə əlaqə saxlayın",
          en: "Contact Me",
          ru: "Свяжитесь со мной",
        },
        subtitle: {
          az: "24 saat ərzində geri dönüş",
          en: "Reply within 24 hours",
          ru: "Ответ в течение 24 часов",
        },
        enabled: true,
      },
      appearance: {
        backgroundColor: "#f9fafb",
        textColor: "#1f2937",
        accentColor: "#3b82f6",
      },
    });
  }
}

/**
 * @security Prevents changing contact hero text / colors without staff authentication (previously: any `Bearer x` worked).
 */
async function handlePOST(request: NextRequest) {
  try {
    const body = await request.json();

    fs.writeFileSync(configPath, JSON.stringify(body, null, 2));

    return NextResponse.json({
      message: "Contact konfiqurasiyası yeniləndi",
      data: body,
    });
  } catch (error) {
    console.error("Contact config update error:", error);
    return NextResponse.json({ message: "Xəta baş verdi" }, { status: 500 });
  }
}

export const POST = requireAdmin(handlePOST);
