// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Admin CRUD for About page sections stored in SiteConfig
// ⚡ WHY THIS APPROACH: configService.updateConfig with audit log; revalidatePath for ISR
// 🔄 ALTERNATIVES: File-based JSON (rejected: no audit, no multi-instance)
// 🗄️ DB KEY: about.*
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/middleware";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { configService } from "@/lib/services/config.service";

const VALID_SECTIONS = [
  "hero",
  "value_props",
  "skills",
  "achievements",
  "timeline",
  "philosophy",
  "tools",
  "certifications",
  "education",
  "languages",
  "press",
  "faq",
  "booking",
] as const;

type AboutSection = (typeof VALID_SECTIONS)[number];

function isValidSection(s: unknown): s is AboutSection {
  return typeof s === "string" && VALID_SECTIONS.includes(s as AboutSection);
}

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId || !hasPermission(session.role, "about", "read")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const section = searchParams.get("section");

  if (section && !isValidSection(section)) {
    return NextResponse.json({ error: "Invalid section" }, { status: 400 });
  }

  try {
    if (section) {
      const value = await configService.getConfigValue(`about.${section}`);
      return NextResponse.json({ key: section, value: value ?? null });
    }
    const all: Record<string, unknown> = {};
    for (const s of VALID_SECTIONS) {
      all[s] = (await configService.getConfigValue(`about.${s}`)) ?? null;
    }
    return NextResponse.json(all);
  } catch (error) {
    console.error("Failed to read about config:", error);
    return NextResponse.json(
      { error: "Failed to load about data" },
      { status: 500 },
    );
  }
}

async function handlePUT(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.role, "about", "update")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      key?: unknown;
      value?: unknown;
    };
    const { key, value } = body;

    if (!isValidSection(key)) {
      return NextResponse.json(
        { error: `Invalid section. Valid: ${VALID_SECTIONS.join(", ")}` },
        { status: 400 },
      );
    }
    if (value === undefined || value === null) {
      return NextResponse.json(
        { error: "value is required" },
        { status: 400 },
      );
    }

    await configService.updateConfig(
      `about.${key}`,
      value as import("@prisma/client").Prisma.InputJsonValue,
      session.adminId,
      adminClientIp(request),
      { group: "about", label: `About ${key}`, type: "json" },
    );

    for (const loc of ["az", "en", "ru"]) {
      revalidatePath(`/${loc}/about`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update about config:", error);
    return NextResponse.json(
      { error: "Failed to update" },
      { status: 500 },
    );
  }
}

export const PUT = requireAdmin(handlePUT);
export const POST = requireAdmin(handlePUT);
