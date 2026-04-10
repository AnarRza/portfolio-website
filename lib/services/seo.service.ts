

import type { Prisma } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import {
  seoRepository,
  type SeoUpsertPayload,
} from "@/lib/repositories/seo.repository";

export type ResolvedSeoForLocale = {
  pageKey: string;
  locale: string;
  title: string;
  description: string;
  ogImage: string | null;
  canonical: string | null;
  robots: string;
  jsonLd: Prisma.JsonValue | null;
};

export type SeoAdminRecord = {
  pageKey: string;
  title: Record<string, string>;
  description: Record<string, string>;
  ogImage: string | null;
  canonical: string | null;
  robots: string;
  jsonLd: Prisma.JsonValue | null;
};

function defaultSeoShape(pageKey: string) {
  return {
    pageKey,
    title: { az: "", en: "", ru: "" },
    description: { az: "", en: "", ru: "" },
    ogImage: null as string | null,
    canonical: null as string | null,
    robots: "index,follow",
    jsonLd: null as Prisma.JsonValue | null,
  };
}

function mergeLocaleMap(
  base: Record<string, string>,
  overlay: unknown,
): Record<string, string> {
  const out = { ...base };
  if (overlay && typeof overlay === "object" && !Array.isArray(overlay)) {
    for (const [k, v] of Object.entries(overlay as Record<string, unknown>)) {
      if (typeof v === "string") out[k] = v;
    }
  }
  return out;
}

function pickLocalized(
  map: Record<string, string>,
  locale: string,
): string {
  if (map[locale]) return map[locale];
  if (map.en) return map.en;
  if (map.az) return map.az;
  const first = Object.values(map).find((v) => v.length > 0);
  return first ?? "";
}

async function getSeoRecordForAdmin(pageKey: string): Promise<SeoAdminRecord> {
  const defaults = defaultSeoShape(pageKey);
  const row = await seoRepository.findByPageKey(pageKey);
  const title = mergeLocaleMap(defaults.title, row?.title);
  const description = mergeLocaleMap(defaults.description, row?.description);
  return {
    pageKey,
    title,
    description,
    ogImage: row?.ogImage ?? null,
    canonical: row?.canonical ?? null,
    robots: row?.robots?.length ? row.robots : defaults.robots,
    jsonLd: row?.jsonLd ?? defaults.jsonLd,
  };
}

async function getSeoForPage(
  pageKey: string,
  locale: string,
): Promise<ResolvedSeoForLocale> {
  const defaults = defaultSeoShape(pageKey);
  const row = await seoRepository.findByPageKey(pageKey);

  const titles = mergeLocaleMap(defaults.title, row?.title);
  const descriptions = mergeLocaleMap(defaults.description, row?.description);

  return {
    pageKey,
    locale,
    title: pickLocalized(titles, locale),
    description: pickLocalized(descriptions, locale),
    ogImage: row?.ogImage ?? defaults.ogImage,
    canonical: row?.canonical ?? defaults.canonical,
    robots: row?.robots?.length ? row.robots : defaults.robots,
    jsonLd: row?.jsonLd ?? defaults.jsonLd,
  };
}

async function updateSeo(
  pageKey: string,
  data: SeoUpsertPayload,
  adminId: string,
  ip?: string,
) {
  const before = await seoRepository.findByPageKey(pageKey);
  const updated = await seoRepository.upsert(pageKey, data);
  logAction(
    adminId,
    AuditAction.SEO_UPDATE,
    pageKey,
    before ?? undefined,
    {
      title: updated.title,
      description: updated.description,
      ogImage: updated.ogImage,
      canonical: updated.canonical,
      robots: updated.robots,
    },
    ip,
  );
  return updated;
}

async function updateSiteSeoDocument(
  document: Record<string, unknown>,
  adminId: string,
  ip?: string,
) {
  const before = await seoRepository.findByPageKey("site");
  const updated = await seoRepository.upsert("site", {
    jsonLd: document as Prisma.InputJsonValue,
  });
  logAction(
    adminId,
    AuditAction.SEO_UPDATE,
    "site",
    before ?? undefined,
    { jsonLd: true },
    ip,
  );
  return updated;
}

const DEFAULT_SITE_SEO_DOCUMENT: Record<string, unknown> = {
  meta: {
    title: { az: "", en: "", ru: "" },
    description: { az: "", en: "", ru: "" },
    keywords: { az: "", en: "", ru: "" },
    author: "",
    canonical: "",
  },
  googleAnalytics: { enabled: false, measurementId: "" },
  yandexMetrica: { enabled: false, counterId: "" },
  googleSearchConsole: { verificationCode: "" },
  yandexWebmaster: { verificationCode: "" },
  bingWebmaster: { verificationCode: "" },
  openGraph: { image: "", siteName: "" },
  twitter: { card: "summary_large_image", site: "" },
  structuredData: {
    enabled: true,
    name: "",
    jobTitle: "",
    email: "",
    telephone: "",
    sameAs: [] as string[],
  },
  sitemap: {
    enabled: true,
    priority: {
      home: 1,
      about: 0.9,
      projects: 0.8,
      blog: 0.8,
      contact: 0.7,
    },
  },
  robots: { allowAll: true, disallow: ["/admin", "/api"] },
  performance: {
    lazyLoadImages: true,
    prefetchLinks: true,
    minifyHTML: true,
    compressImages: true,
  },
};

async function getSiteSeoDocument(): Promise<Record<string, unknown>> {
  const row = await seoRepository.findByPageKey("site");
  if (
    row?.jsonLd &&
    typeof row.jsonLd === "object" &&
    !Array.isArray(row.jsonLd)
  ) {
    return JSON.parse(JSON.stringify(row.jsonLd)) as Record<string, unknown>;
  }
  return JSON.parse(
    JSON.stringify(DEFAULT_SITE_SEO_DOCUMENT),
  ) as Record<string, unknown>;
}

export const seoService = {
  getSeoForPage,
  getSeoRecordForAdmin,
  updateSeo,
  updateSiteSeoDocument,
  getSiteSeoDocument,
};
