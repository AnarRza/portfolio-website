import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

import { configService } from "@/lib/services/config.service";

const TESTIMONIALS_DATA_PATH = path.join(
  process.cwd(),
  "data",
  "testimonials-data.json",
);

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export async function GET() {
  try {
    const items = await configService.getConfigValue("testimonials.items");
    const meta = await configService.getConfigValue("testimonials.meta");
    const m = isRecord(meta) ? meta : {};

    if (Array.isArray(items) && items.length > 0) {
      return NextResponse.json({
        title: m.title,
        subtitle: m.subtitle,
        showRating: typeof m.showRating === "boolean" ? m.showRating : true,
        showCompany: m.showCompany ?? true,
        showAvatar: m.showAvatar ?? true,
        testimonials: items,
      });
    }
  } catch (e) {
    console.error("testimonials DB read:", e);
  }

  try {
    const fileContents = await fs.readFile(TESTIMONIALS_DATA_PATH, "utf8");
    return NextResponse.json(JSON.parse(fileContents));
  } catch (error) {
    console.error("Error reading testimonials data:", error);
    return NextResponse.json(
      {
        title: { az: "Müştəri Rəyləri", en: "Testimonials", ru: "Отзывы" },
        subtitle: {},
        showRating: true,
        testimonials: [],
      },
      { status: 200 },
    );
  }
}
