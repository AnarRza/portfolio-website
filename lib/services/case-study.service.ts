/**
 * @file case-study.service.ts
 * @description Case study admin/public orchestration: Zod, repository, slug collision, audit, revalidation.
 *
 * WHY: Routes stay thin; mutations stay consistent with `AuditAction` + `revalidatePath`.
 * HOW: Validate → repository → `logAction` on writes; SEO strings may use `__i18n__:` JSON prefix.
 * ALTERNATIVES: Dedicated SEO JSON columns (rejected until schema migration).
 *
 * @dependencies @prisma/client, zod, @/lib/repositories/case-study.repository, @/lib/audit/*
 * @sideEffects Prisma writes, audit log, Next.js cache revalidation
 */

import { revalidatePath } from "next/cache";
import type {
  CaseStudy,
  CaseStudyMetric,
  CaseStudyStatus,
  Prisma,
} from "@prisma/client";
import { z, ZodError } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { sanitizeHtml } from "@/lib/utils/sanitize-html";
import {
  caseStudyRepository,
  type CaseStudyMetricCreateWithoutCaseStudyId,
  type CaseStudyWithMetrics,
} from "@/lib/repositories/case-study.repository";
import { webhookService } from "@/lib/services/webhook.service";
import {
  caseStudyCreateSchema,
  caseStudyFilterQuerySchema,
  caseStudyReorderSchema,
  caseStudyUpdateSchema,
  publicCaseStudyListQuerySchema,
  slugCheckSchema,
} from "@/lib/validations/case-study.schema";

const SEO_PACK = "__i18n__:";

export class CaseStudyValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Case study validation failed");
    this.name = "CaseStudyValidationError";
  }
}

export class DuplicateCaseStudySlugError extends Error {
  constructor(public readonly slug: string) {
    super(`Slug already exists: ${slug}`);
    this.name = "DuplicateCaseStudySlugError";
  }
}

export type LocaleCode = "az" | "en" | "ru";

function packLocalizedSeo(loc: {
  az?: string;
  en?: string;
  ru?: string;
}): string | null {
  const az = loc.az?.trim() ?? "";
  const en = loc.en?.trim() ?? "";
  const ru = loc.ru?.trim() ?? "";
  if (!az && !en && !ru) return null;
  return `${SEO_PACK}${JSON.stringify({ az, en, ru })}`;
}

export function unpackLocalizedSeo(
  raw: string | null | undefined,
  locale: LocaleCode,
): string {
  if (!raw) return "";
  if (!raw.startsWith(SEO_PACK)) return raw;
  try {
    const j = JSON.parse(raw.slice(SEO_PACK.length)) as Record<string, string>;
    return (j[locale] || j.az || j.en || j.ru || "").trim();
  } catch {
    return raw;
  }
}

function tri(
  az: string,
  en: string | null | undefined,
  ru: string | null | undefined,
  locale: LocaleCode,
): string {
  if (locale === "en" && en?.trim()) return en.trim();
  if (locale === "ru" && ru?.trim()) return ru.trim();
  return az;
}

function slugifyBase(title: string): string {
  const t = title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
  const s = t
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return s || "case-study";
}

export async function generateSlug(
  title: string,
  excludeCaseStudyId?: string,
): Promise<string> {
  let base = slugifyBase(title);
  if (!base) base = "case-study";
  let candidate = base;
  let n = 2;
  while (await caseStudyRepository.slugExists(candidate, excludeCaseStudyId)) {
    candidate = `${base}-${n}`;
    n += 1;
    if (n > 1000) throw new Error("Slug generation exhausted");
  }
  return candidate;
}

function revalidateCaseStudySurfaces(slug?: string): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/case-studies`);
    revalidatePath(`/${loc}/case-studies`);
    if (slug) revalidatePath(`/${loc}/case-studies/${slug}`);
    revalidatePath(`/${loc}`);
  }
}

function toMetricCreateMany(
  metrics: {
    labelAz: string;
    labelEn?: string | null;
    labelRu?: string | null;
    value: string;
    suffix?: string | null;
    sortOrder?: number;
  }[],
): CaseStudyMetricCreateWithoutCaseStudyId[] {
  return metrics.map((m, i) => ({
    labelAz: m.labelAz,
    labelEn: m.labelEn ?? null,
    labelRu: m.labelRu ?? null,
    value: m.value,
    suffix: m.suffix ?? null,
    sortOrder: m.sortOrder ?? i,
  }));
}

export type CaseStudyAdminRow = {
  id: string;
  slug: string;
  status: CaseStudyStatus;
  featured: boolean;
  sortOrder: number;
  titleAz: string;
  titleEn: string | null;
  titleRu: string | null;
  summaryAz: string;
  coverImage: string | null;
  clientAz: string | null;
  services: string[];
  industryAz: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

function toAdminRow(row: CaseStudy): CaseStudyAdminRow {
  return {
    id: row.id,
    slug: row.slug,
    status: row.status,
    featured: row.featured,
    sortOrder: row.sortOrder,
    titleAz: row.titleAz,
    titleEn: row.titleEn,
    titleRu: row.titleRu,
    summaryAz: row.summaryAz,
    coverImage: row.coverImage,
    clientAz: row.clientAz,
    services: row.services,
    industryAz: row.industryAz,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    publishedAt: row.publishedAt?.toISOString() ?? null,
  };
}

export type CaseStudyAdminListResult =
  | {
      ok: true;
      data: CaseStudyAdminRow[];
      total: number;
      page: number;
      totalPages: number;
    }
  | { ok: false; error: string };

export async function getCaseStudiesForAdmin(
  searchParams: Record<string, string | undefined>,
): Promise<CaseStudyAdminListResult> {
  const parsed = caseStudyFilterQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const q = parsed.data;
  const filter = {
    ...(q.status ? { status: q.status } : {}),
    ...(q.featured !== undefined
      ? { featured: q.featured === "true" }
      : {}),
    ...(q.service ? { service: q.service } : {}),
    ...(q.industry ? { industry: q.industry } : {}),
  };
  const sort = { field: q.sortBy, dir: q.sortDir };
  const skip = (q.page - 1) * q.limit;
  const [rows, total] = await Promise.all([
    caseStudyRepository.findMany(filter, { skip, take: q.limit, sort }),
    caseStudyRepository.countMany(filter),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / q.limit));
  return {
    ok: true,
    data: rows.map(toAdminRow),
    total,
    page: q.page,
    totalPages,
  };
}

export async function getCaseStudyById(
  id: string,
): Promise<CaseStudyWithMetrics | null> {
  return caseStudyRepository.findById(id);
}

export type PublicCaseStudyCard = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  client: string;
  industry: string;
  coverImage: string | null;
  services: string[];
  metricsPreview: { value: string; suffix: string | null; label: string }[];
};

function toPublicCard(
  row: CaseStudy & { metrics: CaseStudyMetric[] },
  locale: LocaleCode,
): PublicCaseStudyCard {
  const metricsPreview = row.metrics.slice(0, 3).map((m) => ({
    value: m.value,
    suffix: m.suffix,
    label: tri(m.labelAz, m.labelEn, m.labelRu, locale),
  }));
  return {
    id: row.id,
    slug: row.slug,
    title: tri(row.titleAz, row.titleEn, row.titleRu, locale),
    summary: tri(row.summaryAz, row.summaryEn, row.summaryRu, locale),
    client: tri(row.clientAz ?? "", row.clientEn, row.clientRu, locale),
    industry: tri(
      row.industryAz ?? "",
      row.industryEn,
      row.industryRu,
      locale,
    ),
    coverImage: row.coverImage,
    services: row.services,
    metricsPreview,
  };
}

export async function getPublishedCaseStudies(
  searchParams: Record<string, string | undefined>,
): Promise<
  | {
      ok: true;
      data: PublicCaseStudyCard[];
      nextCursor: string | null;
      filterOptions: { services: string[]; industries: string[] };
    }
  | { ok: false; error: string }
> {
  const parsed = publicCaseStudyListQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const q = parsed.data;
  const filter: {
    servicesAll?: string[];
    industryContains?: string;
    categoryContains?: string;
  } = {};
  const multiService = (q.service ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (multiService.length) filter.servicesAll = multiService;
  const ind = q.industry ?? q.category;
  if (ind) filter.industryContains = ind;

  let cursor: { publishedAt: Date; id: string } | null = null;
  if (q.cursor) {
    const parts = q.cursor.split("::");
    if (parts.length === 2 && parts[0] && parts[1]) {
      const d = new Date(parts[0]);
      if (!Number.isNaN(d.getTime())) {
        cursor = { publishedAt: d, id: parts[1] };
      }
    }
  }

  const take = q.limit + 1;
  const rows = await caseStudyRepository.findPublishedPage({
    filter,
    take,
    cursor,
  });
  const hasMore = rows.length > q.limit;
  const pageRows = hasMore ? rows.slice(0, q.limit) : rows;
  const last = pageRows[pageRows.length - 1];
  const nextCursor =
    hasMore && last?.publishedAt
      ? `${last.publishedAt.toISOString()}::${last.id}`
      : null;

  const [services, industries] = await Promise.all([
    caseStudyRepository.getAllServices(),
    caseStudyRepository.getAllIndustries(),
  ]);

  return {
    ok: true,
    data: pageRows.map((r) => toPublicCard(r, q.locale)),
    nextCursor,
    filterOptions: { services, industries },
  };
}

export async function getFeaturedCaseStudies(
  locale: LocaleCode,
  take = 6,
): Promise<PublicCaseStudyCard[]> {
  const rows = await caseStudyRepository.findFeaturedForLocale(take);
  return rows.map((r) => toPublicCard(r, locale));
}

export async function getCaseStudyBySlug(
  slug: string,
  locale: LocaleCode,
): Promise<
  | {
      ok: true;
      data: CaseStudyDetailPublic;
    }
  | { ok: false; error: "not_found" }
> {
  const row = await caseStudyRepository.findPublishedBySlug(slug);
  if (!row) return { ok: false, error: "not_found" };
  return { ok: true, data: mapCaseStudyToDetailPublic(row, locale) };
}

export type CaseStudyDetailPublic = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  client: string;
  industry: string;
  /** Normalized key for related lookup (`industryEn` fallback `industryAz`). */
  industryMatchKey: string | null;
  duration: string | null;
  year: number | null;
  projectUrl: string | null;
  services: string[];
  coverImage: string | null;
  galleryImages: string[];
  challengeHtml: string;
  solutionHtml: string;
  resultHtml: string;
  metrics: CaseStudyMetric[];
  publishedAt: string | null;
  metaTitle: string;
  metaDescription: string;
  ogImage: string | null;
  older: { slug: string; title: string } | null;
  newer: { slug: string; title: string } | null;
};

export function mapCaseStudyToDetailPublic(
  row: CaseStudyWithMetrics,
  locale: LocaleCode,
): CaseStudyDetailPublic {
  return {
    id: row.id,
    slug: row.slug,
    title: tri(row.titleAz, row.titleEn, row.titleRu, locale),
    summary: tri(row.summaryAz, row.summaryEn, row.summaryRu, locale),
    client: tri(row.clientAz ?? "", row.clientEn, row.clientRu, locale),
    industry: tri(row.industryAz ?? "", row.industryEn, row.industryRu, locale),
    industryMatchKey: (row.industryEn ?? row.industryAz ?? null)?.trim() || null,
    duration: row.duration,
    year: row.year,
    projectUrl: row.projectUrl,
    services: row.services,
    coverImage: row.coverImage,
    galleryImages: row.galleryImages ?? [],
    challengeHtml: tri(
      row.challengeAz ?? "<p></p>",
      row.challengeEn,
      row.challengeRu,
      locale,
    ),
    solutionHtml: tri(
      row.solutionAz ?? "<p></p>",
      row.solutionEn,
      row.solutionRu,
      locale,
    ),
    resultHtml: tri(row.resultAz ?? "<p></p>", row.resultEn, row.resultRu, locale),
    metrics: row.metrics,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    metaTitle:
      unpackLocalizedSeo(row.metaTitle, locale) ||
      tri(row.titleAz, row.titleEn, row.titleRu, locale),
    metaDescription:
      unpackLocalizedSeo(row.metaDesc, locale) ||
      tri(row.summaryAz, row.summaryEn, row.summaryRu, locale),
    ogImage: row.ogImage,
    older: null,
    newer: null,
  };
}

export async function getCaseStudyDetailWithNav(
  slug: string,
  locale: LocaleCode,
): Promise<
  | {
      ok: true;
      data: CaseStudyDetailPublic;
    }
  | { ok: false; error: "not_found" }
> {
  const row = await caseStudyRepository.findPublishedBySlug(slug);
  if (!row || !row.publishedAt) return { ok: false, error: "not_found" };
  const { older, newer } = await caseStudyRepository.findAdjacentPublished(
    row.publishedAt,
    row.id,
  );
  const base = mapCaseStudyToDetailPublic(row, locale);
  base.older = older
    ? {
        slug: older.slug,
        title: tri(older.titleAz, older.titleEn, older.titleRu, locale),
      }
    : null;
  base.newer = newer
    ? {
        slug: newer.slug,
        title: tri(newer.titleAz, newer.titleEn, newer.titleRu, locale),
      }
    : null;
  return { ok: true, data: base };
}

export async function getRelatedCaseStudies(
  id: string,
  locale: LocaleCode,
  industryKey: string | null,
  limit = 3,
): Promise<PublicCaseStudyCard[]> {
  const rows = await caseStudyRepository.findRelated(id, industryKey, limit);
  return rows.map((r) => toPublicCard(r, locale));
}

export async function getCaseStudyStats(): Promise<{
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
}> {
  return caseStudyRepository.countByStatus();
}

export async function publishedSlugs(): Promise<string[]> {
  return caseStudyRepository.publishedSlugs();
}

function mapCreateToPrisma(
  body: import("@/lib/validations/case-study.schema").CaseStudyCreateInput,
): Prisma.CaseStudyCreateInput {
  const status = body.status ?? "DRAFT";
  return {
    slug: body.slug,
    status,
    featured: body.featured ?? false,
    sortOrder: body.sortOrder ?? 0,
    titleAz: body.title.az,
    titleEn: body.title.en ?? null,
    titleRu: body.title.ru ?? null,
    summaryAz: body.summary.az,
    summaryEn: body.summary.en ?? null,
    summaryRu: body.summary.ru ?? null,
    contentAz: body.content.az,
    contentEn: body.content.en ?? null,
    contentRu: body.content.ru ?? null,
    clientAz: body.client?.az ?? null,
    clientEn: body.client?.en ?? null,
    clientRu: body.client?.ru ?? null,
    industryAz: body.industry?.az ?? null,
    industryEn: body.industry?.en ?? null,
    industryRu: body.industry?.ru ?? null,
    challengeAz: body.challenge?.az ? sanitizeHtml(body.challenge.az) : null,
    challengeEn: body.challenge?.en ? sanitizeHtml(body.challenge.en) : null,
    challengeRu: body.challenge?.ru ? sanitizeHtml(body.challenge.ru) : null,
    solutionAz: body.solution?.az ? sanitizeHtml(body.solution.az) : null,
    solutionEn: body.solution?.en ? sanitizeHtml(body.solution.en) : null,
    solutionRu: body.solution?.ru ? sanitizeHtml(body.solution.ru) : null,
    resultAz: body.result?.az ? sanitizeHtml(body.result.az) : null,
    resultEn: body.result?.en ? sanitizeHtml(body.result.en) : null,
    resultRu: body.result?.ru ? sanitizeHtml(body.result.ru) : null,
    coverImage: body.coverImage ?? null,
    galleryImages: body.galleryImages ?? [],
    duration: body.duration ?? null,
    year: body.year ?? null,
    projectUrl: body.projectUrl ?? null,
    services: body.services ?? [],
    metaTitle: packLocalizedSeo({
      az: body.metaTitle?.az,
      en: body.metaTitle?.en,
      ru: body.metaTitle?.ru,
    }),
    metaDesc: packLocalizedSeo({
      az: body.metaDesc?.az,
      en: body.metaDesc?.en,
      ru: body.metaDesc?.ru,
    }),
    ogImage: body.ogImage ?? null,
    publishedAt:
      status === "PUBLISHED" ? new Date() : null,
    metrics: {
      create: (body.metrics ?? []).map((m, i) => ({
        labelAz: m.labelAz,
        labelEn: m.labelEn ?? null,
        labelRu: m.labelRu ?? null,
        value: m.value,
        suffix: m.suffix ?? null,
        sortOrder: m.sortOrder ?? i,
      })),
    },
  };
}

export async function createCaseStudy(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<CaseStudyWithMetrics> {
  let body: import("@/lib/validations/case-study.schema").CaseStudyCreateInput;
  try {
    body = caseStudyCreateSchema.parse(raw);
  } catch (e) {
    if (e instanceof ZodError) throw new CaseStudyValidationError(e);
    throw e;
  }
  if (await caseStudyRepository.slugExists(body.slug)) {
    throw new DuplicateCaseStudySlugError(body.slug);
  }
  const data = mapCreateToPrisma(body);
  const row = await caseStudyRepository.create(data);
  logAction(adminId, AuditAction.CASE_STUDY_CREATE, row.id, undefined, row, ip);
  revalidateCaseStudySurfaces(row.slug);
  if (row.status === "PUBLISHED") {
    void webhookService.sendWebhook("case_study.published", {
      slug: row.slug,
      title: row.titleAz,
    });
  }
  return row;
}

export async function updateCaseStudy(
  id: string,
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<CaseStudyWithMetrics> {
  let body: import("@/lib/validations/case-study.schema").CaseStudyUpdateInput;
  try {
    body = caseStudyUpdateSchema.parse(raw);
  } catch (e) {
    if (e instanceof ZodError) throw new CaseStudyValidationError(e);
    throw e;
  }
  const existing = await caseStudyRepository.findById(id);
  if (!existing) {
    throw new Error("Case study not found");
  }

  if (body.slug && body.slug !== existing.slug) {
    if (await caseStudyRepository.slugExists(body.slug, id)) {
      throw new DuplicateCaseStudySlugError(body.slug);
    }
  }

  const data: Prisma.CaseStudyUpdateInput = {};

  if (body.slug !== undefined) data.slug = body.slug;
  if (body.featured !== undefined) data.featured = body.featured;
  if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;
  if (body.title) {
    if (body.title.az !== undefined) data.titleAz = body.title.az;
    if (body.title.en !== undefined) data.titleEn = body.title.en;
    if (body.title.ru !== undefined) data.titleRu = body.title.ru;
  }
  if (body.summary) {
    if (body.summary.az !== undefined) data.summaryAz = body.summary.az;
    if (body.summary.en !== undefined) data.summaryEn = body.summary.en;
    if (body.summary.ru !== undefined) data.summaryRu = body.summary.ru;
  }
  if (body.content) {
    if (body.content.az !== undefined) data.contentAz = body.content.az;
    if (body.content.en !== undefined) data.contentEn = body.content.en;
    if (body.content.ru !== undefined) data.contentRu = body.content.ru;
  }
  if (body.client) {
    if (body.client.az !== undefined) data.clientAz = body.client.az;
    if (body.client.en !== undefined) data.clientEn = body.client.en;
    if (body.client.ru !== undefined) data.clientRu = body.client.ru;
  }
  if (body.industry) {
    if (body.industry.az !== undefined) data.industryAz = body.industry.az;
    if (body.industry.en !== undefined) data.industryEn = body.industry.en;
    if (body.industry.ru !== undefined) data.industryRu = body.industry.ru;
  }
  if (body.challenge) {
    if (body.challenge.az !== undefined) data.challengeAz = body.challenge.az ? sanitizeHtml(body.challenge.az) : null;
    if (body.challenge.en !== undefined) data.challengeEn = body.challenge.en ? sanitizeHtml(body.challenge.en) : null;
    if (body.challenge.ru !== undefined) data.challengeRu = body.challenge.ru ? sanitizeHtml(body.challenge.ru) : null;
  }
  if (body.solution) {
    if (body.solution.az !== undefined) data.solutionAz = body.solution.az ? sanitizeHtml(body.solution.az) : null;
    if (body.solution.en !== undefined) data.solutionEn = body.solution.en ? sanitizeHtml(body.solution.en) : null;
    if (body.solution.ru !== undefined) data.solutionRu = body.solution.ru ? sanitizeHtml(body.solution.ru) : null;
  }
  if (body.result) {
    if (body.result.az !== undefined) data.resultAz = body.result.az ? sanitizeHtml(body.result.az) : null;
    if (body.result.en !== undefined) data.resultEn = body.result.en ? sanitizeHtml(body.result.en) : null;
    if (body.result.ru !== undefined) data.resultRu = body.result.ru ? sanitizeHtml(body.result.ru) : null;
  }
  if (body.coverImage !== undefined) data.coverImage = body.coverImage;
  if (body.galleryImages !== undefined) data.galleryImages = body.galleryImages;
  if (body.duration !== undefined) data.duration = body.duration;
  if (body.year !== undefined) data.year = body.year;
  if (body.projectUrl !== undefined) data.projectUrl = body.projectUrl;
  if (body.services !== undefined) data.services = body.services;
  if (body.metaTitle) {
    data.metaTitle = packLocalizedSeo({
      az: body.metaTitle.az,
      en: body.metaTitle.en,
      ru: body.metaTitle.ru,
    });
  }
  if (body.metaDesc) {
    data.metaDesc = packLocalizedSeo({
      az: body.metaDesc.az,
      en: body.metaDesc.en,
      ru: body.metaDesc.ru,
    });
  }
  if (body.ogImage !== undefined) data.ogImage = body.ogImage;

  let metricsPayload: CaseStudyMetricCreateWithoutCaseStudyId[] | null | undefined;
  if (body.metrics !== undefined) {
    metricsPayload = toMetricCreateMany(
      body.metrics.map((m) => ({
        labelAz: m.labelAz,
        labelEn: m.labelEn,
        labelRu: m.labelRu,
        value: m.value,
        suffix: m.suffix,
        sortOrder: m.sortOrder,
      })),
    );
  }

  const row = await caseStudyRepository.updateCaseStudyAndMetrics(
    id,
    data,
    metricsPayload,
  );
  logAction(adminId, AuditAction.CASE_STUDY_UPDATE, id, existing, row, ip);
  revalidateCaseStudySurfaces(row.slug);
  if (existing.status !== "PUBLISHED" && row.status === "PUBLISHED") {
    void webhookService.sendWebhook("case_study.published", {
      slug: row.slug,
      title: row.titleAz,
    });
  }
  return row;
}

export async function publishCaseStudy(
  id: string,
  adminId: string,
  ip?: string,
): Promise<CaseStudy> {
  const before = await caseStudyRepository.findById(id);
  if (!before) throw new Error("Case study not found");
  const row = await caseStudyRepository.updateStatus(
    id,
    "PUBLISHED",
    new Date(),
  );
  logAction(adminId, AuditAction.CASE_STUDY_STATUS, id, before, row, ip);
  revalidateCaseStudySurfaces(row.slug);
  if (before.status !== "PUBLISHED") {
    void webhookService.sendWebhook("case_study.published", {
      slug: row.slug,
      title: row.titleAz,
    });
  }
  return row;
}

export async function archiveCaseStudy(
  id: string,
  adminId: string,
  ip?: string,
): Promise<CaseStudy> {
  const before = await caseStudyRepository.findById(id);
  if (!before) throw new Error("Case study not found");
  const row = await caseStudyRepository.updateStatus(id, "ARCHIVED", before.publishedAt);
  logAction(adminId, AuditAction.CASE_STUDY_STATUS, id, before, row, ip);
  revalidateCaseStudySurfaces(row.slug);
  return row;
}

export async function draftCaseStudy(
  id: string,
  adminId: string,
  ip?: string,
): Promise<CaseStudy> {
  const before = await caseStudyRepository.findById(id);
  if (!before) throw new Error("Case study not found");
  const row = await caseStudyRepository.updateStatus(id, "DRAFT", null);
  logAction(adminId, AuditAction.CASE_STUDY_STATUS, id, before, row, ip);
  revalidateCaseStudySurfaces(row.slug);
  return row;
}

export async function toggleFeaturedCaseStudy(
  id: string,
  adminId: string,
  ip?: string,
): Promise<CaseStudy> {
  const before = await caseStudyRepository.findById(id);
  if (!before) throw new Error("Case study not found");
  const row = await caseStudyRepository.updateCaseStudyAndMetrics(
    id,
    { featured: !before.featured },
    null,
  );
  logAction(adminId, AuditAction.CASE_STUDY_UPDATE, id, before, row, ip);
  revalidateCaseStudySurfaces(row.slug);
  return row;
}

export async function reorderCaseStudies(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<void> {
  let body: z.infer<typeof caseStudyReorderSchema>;
  try {
    body = caseStudyReorderSchema.parse(raw);
  } catch (e) {
    if (e instanceof ZodError) throw new CaseStudyValidationError(e);
    throw e;
  }
  const before = await Promise.all(
    body.ids.map((i) => caseStudyRepository.findById(i)),
  );
  await caseStudyRepository.updateSortOrders(body.ids);
  logAction(
    adminId,
    AuditAction.CASE_STUDY_REORDER,
    "case-studies",
    before.map((b) => b?.id),
    body.ids,
    ip,
  );
  revalidateCaseStudySurfaces();
}

export async function deleteCaseStudy(
  id: string,
  adminId: string,
  ip?: string,
): Promise<void> {
  const before = await caseStudyRepository.findById(id);
  if (!before) throw new Error("Case study not found");
  await caseStudyRepository.delete(id);
  logAction(adminId, AuditAction.CASE_STUDY_DELETE, id, before, null, ip);
  revalidateCaseStudySurfaces(before.slug);
}

export async function resolveSlugFromTitle(
  raw: unknown,
): Promise<{ slug: string }> {
  const body = slugCheckSchema.parse(raw);
  const slug = await generateSlug(body.title, body.excludeCaseStudyId);
  return { slug };
}

export async function getCaseStudyBySlugForPreview(
  slug: string,
): Promise<CaseStudyWithMetrics | null> {
  return caseStudyRepository.findBySlug(slug);
}

export const caseStudyService = {
  getCaseStudiesForAdmin,
  getCaseStudyById,
  getPublishedCaseStudies,
  getFeaturedCaseStudies,
  getCaseStudyBySlug,
  getCaseStudyDetailWithNav,
  getRelatedCaseStudies,
  getCaseStudyStats,
  createCaseStudy,
  updateCaseStudy,
  publishCaseStudy,
  archiveCaseStudy,
  draftCaseStudy,
  toggleFeaturedCaseStudy,
  reorderCaseStudies,
  deleteCaseStudy,
  generateSlug,
  resolveSlugFromTitle,
  publishedSlugs,
  getCaseStudyBySlugForPreview,
  unpackLocalizedSeo,
  mapCaseStudyToDetailPublic,
};
