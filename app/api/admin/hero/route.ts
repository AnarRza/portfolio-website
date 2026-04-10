import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import fs from "fs";
import path from "path";
import { verifyAdmin } from "@/lib/admin/auth";
import { configService } from "@/lib/services/config.service";

const heroDataPath = path.join(process.cwd(), "data", "hero-data.json");

function deepMerge(
  base: Record<string, unknown>,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(patch)) {
    const pv = patch[key];
    const bv = out[key];
    if (
      pv !== null &&
      typeof pv === "object" &&
      !Array.isArray(pv) &&
      bv !== null &&
      typeof bv === "object" &&
      !Array.isArray(bv)
    ) {
      out[key] = deepMerge(bv as Record<string, unknown>, pv as Record<string, unknown>);
    } else if (pv !== undefined) {
      out[key] = pv;
    }
  }
  return out;
}

function readFileDefaults(): Record<string, unknown> {
  try {
    const raw = fs.readFileSync(heroDataPath, "utf8");
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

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
    const fileDefaults = readFileDefaults();
    const merged = deepMerge(fileDefaults, fromDb) as Record<string, unknown>;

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

    try {
      fs.writeFileSync(heroDataPath, JSON.stringify(normalized, null, 2));
    } catch (e) {
      console.warn("Could not write hero-data.json backup:", e);
    }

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
