import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdmin } from "@/lib/admin/auth";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { configService } from "@/lib/services/config.service";

function socialToAdminArray(sm: unknown): Record<string, unknown>[] {
  if (Array.isArray(sm)) return sm as Record<string, unknown>[];
  if (sm && typeof sm === "object" && !Array.isArray(sm)) {
    const o = sm as Record<string, string>;
    const order = ["github", "linkedin", "twitter", "instagram", "youtube"];
    return order
      .filter((p) => typeof o[p] === "string" && o[p].trim() !== "")
      .map((platform, idx) => ({
        platform,
        url: o[platform],
        enabled: true,
        iconType: "react-icon",
        order: idx + 1,
      }));
  }
  return [];
}

function socialFromAdminArray(items: unknown[]): Record<string, string> {
  const out: Record<string, string> = {
    github: "",
    linkedin: "",
    twitter: "",
    instagram: "",
  };
  for (const row of items) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const p =
      typeof r.platform === "string" ? r.platform.toLowerCase().trim() : "";
    const url = typeof r.url === "string" ? r.url : "";
    if (p && p in out && r.enabled !== false) {
      out[p] = url;
    }
  }
  return out;
}

export async function GET(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const fromDb = await configService.getHeroDocumentJson();
    
    // Set default structure if DB is completely empty for Hero
    const merged = Object.keys(fromDb).length > 0 ? { ...fromDb } : {
      profile: {
        name: "Developer Name",
        title: { az: "Full-Stack Geliştirici", en: "Full-Stack Developer", ru: "Full-Stack Разработчик" },
        bio: { az: "Qısa məlumat", en: "Short bio", ru: "Краткая биография" },
        avatar: "",
        image: ""
      },
      content: {
        location: { az: "Bakı, Azərbaycan", en: "Baku, Azerbaijan", ru: "Баку, Азербайджан" },
        experience: { years: "5+", label: { az: "İl Təcrübə", en: "Years Experience", ru: "Лет Опыта" } },
        projects: { count: "50+", label: { az: "Tamamlanmış Layihə", en: "Completed Projects", ru: "Завершенных Проектов" } }
      },
      socialMedia: {},
      appearance: {}
    };

    merged.socialMedia = socialToAdminArray(merged.socialMedia);

    const prof = merged.profile;
    if (prof && typeof prof === "object" && !Array.isArray(prof)) {
      const p = prof as Record<string, unknown>;
      const avatar = typeof p.avatar === "string" ? p.avatar : "";
      const image = typeof p.image === "string" ? p.image : "";
      if (!avatar && image) p.avatar = image;
      if (!image && avatar) p.image = avatar;
    }

    return NextResponse.json(merged);
  } catch (error) {
    console.error("Error fetching hero data:", error);
    return NextResponse.json(
      { error: "Failed to fetch hero data" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const isAdmin = await verifyAdmin(request);
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await getSession(request);
    if (!session?.role || !hasPermission(session.role, "site", "update")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as Record<string, unknown>;

    const requiredSections = ["profile", "content", "socialMedia", "appearance"];
    for (const section of requiredSections) {
      if (!body[section]) {
        return NextResponse.json(
          { error: `Missing required section: ${section}` },
          { status: 400 },
        );
      }
    }

    const normalized: Record<string, unknown> = { ...body };
    if (Array.isArray(normalized.socialMedia)) {
      normalized.socialMedia = socialFromAdminArray(
        normalized.socialMedia as unknown[],
      );
    }

    const prof = normalized.profile;
    if (prof && typeof prof === "object" && !Array.isArray(prof)) {
      const p = prof as Record<string, unknown>;
      const av = typeof p.avatar === "string" ? p.avatar : "";
      const im = typeof p.image === "string" ? p.image : "";
      if (av && !im) p.image = av;
      if (im && !av) p.avatar = im;
    }

    await configService.saveHeroDocumentFromAdmin(normalized);

    for (const loc of ["az", "en", "ru"] as const) {
      revalidatePath(`/${loc}`);
    }

    return NextResponse.json({ success: true, data: normalized });
  } catch (error) {
    console.error("Error saving hero data:", error);
    return NextResponse.json(
      { error: "Failed to save hero data" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  return POST(request);
}
