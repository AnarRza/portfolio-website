import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import {
  isHomeAdminSection,
  listWriteTargetsForSection,
} from "@/lib/admin/home-section-registry";
import type { HomeAdminSection } from "@/lib/admin/home-section-registry";
import { requireAdmin } from "@/lib/auth/middleware";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { cache } from "@/lib/cache-manager";
import { configService } from "@/lib/services/config.service";

export const runtime = "nodejs";

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function adminClientIp(request: NextRequest): string | undefined {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined
  );
}

function revalidateHomeSurfaces(): void {
  revalidatePath("/");
  revalidatePath("/az");
  revalidatePath("/en");
  revalidatePath("/ru");
}

async function readSection(section: HomeAdminSection): Promise<unknown> {
  switch (section) {
    case "hero": {
      const doc = await configService.getHeroDocumentJson();
      const targets = listWriteTargetsForSection("hero");
      const entries = await Promise.all(
        targets.map(async (t) => {
          const v = await configService.getConfigValue(t.key);
          return [t.key.replace(/^hero\./, ""), v] as const;
        }),
      );
      return { document: doc, ...Object.fromEntries(entries) };
    }
    case "social_proof":
      return (await configService.getConfigValue("social_proof")) ?? null;
    case "metrics":
      return (await configService.getConfigValue("metrics.counters")) ?? null;
    case "skills": {
      const [heading, subtitle, overline, items] = await Promise.all([
        configService.getConfigValue("skills.heading"),
        configService.getConfigValue("skills.subtitle"),
        configService.getConfigValue("skills.overline"),
        configService.getConfigValue("skills.items"),
      ]);
      return { heading, subtitle, overline, items };
    }
    case "process": {
      const [steps, heading, subtitle, overline] = await Promise.all([
        configService.getConfigValue("process.steps"),
        configService.getConfigValue("process.heading"),
        configService.getConfigValue("process.subtitle"),
        configService.getConfigValue("process.overline"),
      ]);
      return { steps, heading, subtitle, overline };
    }
    case "pricing": {
      const [tiers, heading, guarantee] = await Promise.all([
        configService.getConfigValue("pricing.tiers"),
        configService.getConfigValue("pricing.heading"),
        configService.getConfigValue("pricing.guarantee"),
      ]);
      return { tiers, heading, guarantee };
    }
    case "testimonials":
      return (await configService.getConfigValue("testimonials.meta")) ?? null;
    case "blog": {
      const [heading, overline, postsLimit] = await Promise.all([
        configService.getConfigValue("blog_home.heading"),
        configService.getConfigValue("blog_home.overline"),
        configService.getConfigValue("blog_home.postsLimit"),
      ]);
      return { heading, overline, postsLimit };
    }
    case "faq": {
      const [items, categories, heading, subtitle, title] = await Promise.all([
        configService.getConfigValue("faq.items"),
        configService.getConfigValue("faq.categories"),
        configService.getConfigValue("faq.heading"),
        configService.getConfigValue("faq.subtitle"),
        configService.getConfigValue("faq.title"),
      ]);
      return { items, categories, heading, subtitle, title };
    }
    case "contact": {
      const [heading, subtitle, subjects, responseTime, miniProof] =
        await Promise.all([
          configService.getConfigValue("contact.heading"),
          configService.getConfigValue("contact.subtitle"),
          configService.getConfigValue("contact.subjects"),
          configService.getConfigValue("contact.responseTime"),
          configService.getConfigValue("contact.miniProof"),
        ]);
      return { heading, subtitle, subjects, responseTime, miniProof };
    }
    case "seo":
      return {
        hint: "Use the SEO admin screen for per-page metadata.",
        adminPath: "/admin/seo",
      };
    default:
      return null;
  }
}

type RouteCtx = { params: { section: string } };

async function handleGET(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.role, "site", "read")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { section } = context.params;
  if (!isHomeAdminSection(section)) {
    return NextResponse.json({ error: "Invalid section" }, { status: 400 });
  }

  try {
    const data = await readSection(section);
    return NextResponse.json({ section, data });
  } catch (e) {
    console.error("[admin/home GET]", section, e);
    return NextResponse.json({ error: "Failed to load" }, { status: 500 });
  }
}

function resolveConfigKey(
  section: HomeAdminSection,
  rawKey: string,
  allowed: Set<string>,
): string | null {
  if (allowed.has(rawKey)) return rawKey;
  if (section === "hero" && !rawKey.includes(".")) {
    const k = `hero.${rawKey}`;
    return allowed.has(k) ? k : null;
  }
  const prefixMap: Partial<Record<HomeAdminSection, string>> = {
    faq: "faq",
    contact: "contact",
    blog: "blog_home",
    skills: "skills",
    process: "process",
    pricing: "pricing",
  };
  const prefix = prefixMap[section];
  if (prefix && !rawKey.includes(".")) {
    const k = `${prefix}.${rawKey}`;
    return allowed.has(k) ? k : null;
  }
  return null;
}

async function handlePATCH(request: NextRequest, context: RouteCtx) {
  const session = await getSession(request);
  if (!session?.adminId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasPermission(session.role, "site", "update")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { section } = context.params;
  if (!isHomeAdminSection(section)) {
    return NextResponse.json({ error: "Invalid section" }, { status: 400 });
  }

  if (section === "seo") {
    return NextResponse.json(
      { error: "SEO is managed under /admin/seo" },
      { status: 400 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const body = isRecord(json) ? json : {};
  const updates = isRecord(body.updates)
    ? body.updates
    : isRecord(body.patch)
      ? body.patch
      : body;

  const allowedKeys = new Set(
    listWriteTargetsForSection(section).map((t) => t.key),
  );

  const ip = adminClientIp(request);

  try {
    for (const [rawKey, value] of Object.entries(updates)) {
      if (value === undefined) continue;
      const key = resolveConfigKey(section, rawKey, allowedKeys);
      if (!key) {
        return NextResponse.json(
          { error: `Key not allowed for section: ${rawKey}` },
          { status: 400 },
        );
      }
      const meta = listWriteTargetsForSection(section).find((m) => m.key === key);
      if (!meta) continue;
      await configService.updateConfig(
        key,
        value as Prisma.InputJsonValue,
        session.adminId,
        ip,
        { group: meta.group, label: meta.label, type: "json" },
      );
    }

    if (section === "hero") {
      await configService.syncHeroLegacyDocumentFromFlatAdminKeys(
        session.adminId,
        ip,
      );
      cache.evictKeysContaining("/api/hero");
    }

    revalidateHomeSurfaces();
    const data = await readSection(section);
    return NextResponse.json({ ok: true, section, data });
  } catch (e) {
    console.error("[admin/home PATCH]", section, e);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export const GET = requireAdmin(handleGET);
export const PATCH = requireAdmin(handlePATCH);
