// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Public GET: contact section — DB `contact.*` merged over legacy file.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

import { loadContactConfigFromDb } from "@/lib/public/contact-config-db";
import { requireAdmin } from "@/lib/auth/middleware";

const configPath = path.join(process.cwd(), "data", "contact-config.json");

function deepMerge(
  base: Record<string, unknown>,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      typeof out[k] === "object" &&
      out[k] !== null &&
      !Array.isArray(out[k])
    ) {
      out[k] = deepMerge(out[k] as Record<string, unknown>, v as Record<string, unknown>);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

function readFileConfig(): Record<string, unknown> {
  try {
    const data = fs.readFileSync(configPath, "utf8");
    return JSON.parse(data) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function GET() {
  try {
    const fileCfg = readFileConfig();
    const fromDb = await loadContactConfigFromDb();
    const merged =
      fromDb && Object.keys(fromDb).length > 0
        ? deepMerge(fileCfg, fromDb)
        : fileCfg;

    if (Object.keys(merged).length > 0) {
      return NextResponse.json(merged);
    }
  } catch (error) {
    console.error("Contact config read error:", error);
  }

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
    contactInfo: {
      email: "hello@example.com",
      phone: "",
      address: { az: "Bakı, Azərbaycan", en: "Baku, Azerbaijan", ru: "Баку, Азербайджан" },
    },
    socialMedia: {
      github: "",
      linkedin: "",
      instagram: "",
      twitter: "",
      whatsapp: "",
    },
    appearance: {
      backgroundColor: "#f9fafb",
      textColor: "#1f2937",
      accentColor: "#3b82f6",
    },
  });
}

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
