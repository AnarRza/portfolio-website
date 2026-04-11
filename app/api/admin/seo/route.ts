// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Admin SEO API — per-page `SeoMeta` rows + global `site` JSON document (legacy admin tabs).
// ⚡ WHY THIS APPROACH: GET `?global=1` vs `?pageKey=`; PUT discriminates `global` vs page payload; `revalidatePath` after writes.
// 🔄 ALTERNATIVES: Split routes (rejected: user asked one route); file-based seo-config.json (removed).
// 🔍 SEO IMPACT: Edits hit DB and invalidate cached metadata/layouts so `generateMetadata` picks up changes.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";

import { verifyAdmin } from "@/lib/admin/auth";
import { getSession } from "@/lib/auth/session";
import { locales } from "@/i18n";
import type { SeoUpsertPayload } from "@/lib/repositories/seo.repository";
import { seoService } from "@/lib/services/seo.service";

export const runtime = "nodejs";

const localeShape = z.object({
  az: z.string(),
  en: z.string(),
  ru: z.string(),
});

const pageKeySchema = z.enum(["home", "about", "blog", "contact"]);

const putPageBodySchema = z.object({
  pageKey: pageKeySchema,
  title: localeShape,
  description: localeShape,
  ogImage: z.string().nullable().optional(),
  canonical: z.string().nullable().optional(),
  robots: z.string().min(1),
  jsonLd: z.unknown().nullable().optional(),
});

function clientIp(req: NextRequest): string | undefined {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
}

function revalidateAfterPageSeoUpdate(pageKey: string) {
  for (const locale of locales) {
    const base =
      pageKey === "home" ? `/${locale}` : `/${locale}/${pageKey}`;
    revalidatePath(base, "page");
    revalidatePath(base, "layout");
  }
}

function revalidateAfterGlobalSeoUpdate() {
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  for (const locale of locales) {
    revalidatePath(`/${locale}`, "layout");
  }
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const global = req.nextUrl.searchParams.get("global");
  const pageKey = req.nextUrl.searchParams.get("pageKey");

  try {
    if (global === "1") {
      const doc = await seoService.getSiteSeoDocument();
      return NextResponse.json(doc);
    }
    if (pageKey) {
      const parsed = pageKeySchema.safeParse(pageKey);
      if (!parsed.success) {
        return NextResponse.json({ message: "Invalid pageKey" }, { status: 400 });
      }
      const record = await seoService.getSeoRecordForAdmin(parsed.data);
      return NextResponse.json(record);
    }
    return NextResponse.json(
      {
        message: "Provide ?global=1 or ?pageKey=home|about|blog|contact",
      },
      { status: 400 },
    );
  } catch (error) {
    console.error("GET /api/admin/seo:", error);
    return NextResponse.json({ message: "Failed to load SEO" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const session = await getSession(req);
  if (!session?.adminId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const ip = clientIp(req);

  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (body.global === true) {
      const doc = body.document;
      if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
        return NextResponse.json(
          { message: "Invalid document" },
          { status: 400 },
        );
      }
      await seoService.updateSiteSeoDocument(
        doc as Record<string, unknown>,
        session.adminId,
        ip,
      );
      revalidateAfterGlobalSeoUpdate();
      return NextResponse.json({ ok: true });
    }

    const parsed = putPageBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid body", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const p = parsed.data;
    const upsertPayload: SeoUpsertPayload = {
      title: p.title as Prisma.InputJsonValue,
      description: p.description as Prisma.InputJsonValue,
      ogImage: p.ogImage ?? null,
      canonical: p.canonical ?? null,
      robots: p.robots,
    };
    if (p.jsonLd !== undefined) {
      upsertPayload.jsonLd =
        p.jsonLd === null
          ? Prisma.JsonNull
          : (p.jsonLd as Prisma.InputJsonValue);
    }

    await seoService.updateSeo(p.pageKey, upsertPayload, session.adminId, ip);
    revalidateAfterPageSeoUpdate(p.pageKey);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PUT /api/admin/seo:", error);
    return NextResponse.json({ message: "Failed to save SEO" }, { status: 500 });
  }
}

/** @deprecated Use PUT with `{ global: true, document }` — kept for older admin clients. */
export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const session = await getSession(req);
  if (!session?.adminId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const ip = clientIp(req);
  try {
    const body = (await req.json()) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ message: "Invalid body" }, { status: 400 });
    }
    await seoService.updateSiteSeoDocument(
      body as Record<string, unknown>,
      session.adminId,
      ip,
    );
    revalidateAfterGlobalSeoUpdate();
    return NextResponse.json({ ok: true, message: "SEO config updated" });
  } catch (error) {
    console.error("POST /api/admin/seo:", error);
    return NextResponse.json({ message: "Failed to save SEO" }, { status: 500 });
  }
}
