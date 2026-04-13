import { NextResponse } from "next/server";

import { navFooterService } from "@/lib/services/nav-footer.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await navFooterService.getFooterForPublicAsync("az");
    return NextResponse.json(data);
  } catch (error) {
    console.error("footer GET failed", error);
    return NextResponse.json({ error: "Failed to fetch footer data" }, { status: 500 });
  }
}
