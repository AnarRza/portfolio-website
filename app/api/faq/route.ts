import { NextResponse } from "next/server";

import {
  DEFAULT_FAQ_ITEMS,
  DEFAULT_FAQ_SUBTITLE,
  DEFAULT_FAQ_TITLE,
} from "@/lib/marketing/default-home-data";
import { configService } from "@/lib/services/config.service";

export const dynamic = "force-dynamic";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export async function GET() {
  try {
    const [itemsRaw, titleRaw, subtitleRaw] = await Promise.all([
      configService.getConfigValue("faq.items"),
      configService.getConfigValue("faq.title"),
      configService.getConfigValue("faq.subtitle"),
    ]);

    const items = Array.isArray(itemsRaw) ? itemsRaw : DEFAULT_FAQ_ITEMS;
    const title = isPlainObject(titleRaw) ? titleRaw : DEFAULT_FAQ_TITLE;
    const subtitle = isPlainObject(subtitleRaw) ? subtitleRaw : DEFAULT_FAQ_SUBTITLE;

    return NextResponse.json({ items, title, subtitle });
  } catch (error) {
    console.error("FAQ read error:", error);
    return NextResponse.json({ message: "Failed to load FAQ" }, { status: 500 });
  }
}
