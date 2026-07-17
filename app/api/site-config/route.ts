import { NextRequest, NextResponse } from "next/server";
import { configService } from "@/lib/services/config.service";

export async function GET(_req: NextRequest) {
  try {
    const config = await configService.getSiteConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error("Site config DB read error:", error);
    return NextResponse.json({ message: "Failed to load site config" }, { status: 500 });
  }
}
