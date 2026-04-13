/**
 * @file route.ts — /api/admin/blog-settings
 * @description Read/update SiteConfig keys for public blog index marketing copy.
 */

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { BLOG_PAGE_CONFIG_KEYS } from "@/lib/blog/blog-page-settings.shared";
import { blogSettingsPatchSchema } from "@/lib/validations/blog-settings.schema";
import { configRepository } from "@/lib/repositories/config.repository";
import { configService } from "@/lib/services/config.service";

export const runtime = "nodejs";

function adminClientIp(request: NextRequest): string | undefined {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
}

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId || !hasPermission(session.role, "blog", "read")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [a, b, c, d] = await Promise.all([
      configRepository.get(BLOG_PAGE_CONFIG_KEYS.heroOverline),
      configRepository.get(BLOG_PAGE_CONFIG_KEYS.heroSubtitle),
      configRepository.get(BLOG_PAGE_CONFIG_KEYS.newsletterTitle),
      configRepository.get(BLOG_PAGE_CONFIG_KEYS.newsletterSubtitle),
    ]);
    return NextResponse.json({
      heroOverline: a?.value ?? { az: "", en: "", ru: "" },
      heroSubtitle: b?.value ?? { az: "", en: "", ru: "" },
      newsletterTitle: c?.value ?? { az: "", en: "", ru: "" },
      newsletterSubtitle: d?.value ?? { az: "", en: "", ru: "" },
    });
  } catch (e) {
    console.error("blog-settings GET", e);
    return NextResponse.json({ error: "Failed to load" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getSession(request);
  if (!session?.adminId || !hasPermission(session.role, "blog", "update")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = blogSettingsPatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const ip = adminClientIp(request);
  const adminId = session.adminId;
  const meta = {
    group: "blog",
    type: "json" as const,
  };

  try {
    await configService.updateConfig(
      BLOG_PAGE_CONFIG_KEYS.heroOverline,
      parsed.data.heroOverline,
      adminId,
      ip,
      { ...meta, label: "Blog hero overline" },
    );
    await configService.updateConfig(
      BLOG_PAGE_CONFIG_KEYS.heroSubtitle,
      parsed.data.heroSubtitle,
      adminId,
      ip,
      { ...meta, label: "Blog hero subtitle" },
    );
    await configService.updateConfig(
      BLOG_PAGE_CONFIG_KEYS.newsletterTitle,
      parsed.data.newsletterTitle,
      adminId,
      ip,
      { ...meta, label: "Blog newsletter title" },
    );
    await configService.updateConfig(
      BLOG_PAGE_CONFIG_KEYS.newsletterSubtitle,
      parsed.data.newsletterSubtitle,
      adminId,
      ip,
      { ...meta, label: "Blog newsletter subtitle" },
    );

    for (const loc of ["az", "en", "ru"] as const) {
      revalidatePath(`/${loc}/blog`);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("blog-settings PATCH", e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
