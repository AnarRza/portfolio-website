import { NextResponse } from "next/server";

import { getPublicMarketingBundle } from "@/lib/marketing/site-config-marketing";

export async function GET() {
  try {
    return NextResponse.json(await getPublicMarketingBundle());
  } catch (e) {
    console.error("public/marketing", e);
    return NextResponse.json({ message: "Failed to load marketing config" }, { status: 500 });
  }
}
