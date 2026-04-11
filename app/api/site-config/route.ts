import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

import { configService } from "@/lib/services/config.service";

const CONFIG_PATH = path.join(process.cwd(), "data", "site-config.json");

export async function GET(_req: NextRequest) {
  try {
    const merged = await configService.getSiteConfig();
    return NextResponse.json(merged);
  } catch (error) {
    console.error("Site config DB read:", error);
  }

  try {
    const fileContents = await fs.readFile(CONFIG_PATH, "utf8");
    return NextResponse.json(JSON.parse(fileContents));
  } catch (error) {
    console.error("Error reading site config:", error);
    return NextResponse.json({ message: "Failed to load site config" }, { status: 500 });
  }
}
