import { NextRequest, NextResponse } from "next/server";

import { locales } from "@/i18n";
import { navFooterService } from "@/lib/services/nav-footer.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalizeLocale(raw: string | null): string {
  const v = (raw ?? "az").toLowerCase();
  return (locales as readonly string[]).includes(v) ? v : "az";
}

export async function GET(request: NextRequest) {
  try {
    const locale = normalizeLocale(request.nextUrl.searchParams.get("locale"));
    const data = await navFooterService.getNavbarForPublicAsync(locale);
    return NextResponse.json(data);
  } catch (error) {
    console.error("navbar-config GET failed", error);
    return NextResponse.json(
      {
        logoType: "text",
        logoLabel: "Portfolio",
        logoImageUrl: null,
        logoAlt: null,
        links: [],
        cta: {
          label: "",
          url: "/contact",
          style: "primary" as const,
          visible: true,
        },
        announcement: {
          active: false,
          text: "",
          url: null,
          color: null,
          closable: true,
        },
        isSticky: true,
        transparentHero: true,
      },
      { status: 200 },
    );
  }
}
