/**
 * @file gdpr.service.ts
 * @description GDPR singleton config, localized public DTO, consent logging with IP hashing, and admin stats.
 *
 * WHY: Centralizes audit + ISR revalidation after config mutations.
 * HOW: Repository I/O → Prisma update mapping → `logAction` → `revalidatePath` for all locales.
 * ALTERNATIVES: Edge-only consent logging (rejected: needs Prisma + crypto SHA256).
 *
 * @dependencies node:crypto, next/cache, @prisma/client, @/lib/repositories/gdpr.repository, @/lib/audit/*
 * @sideEffects DB writes, audit log, revalidatePath
 */

import { createHash } from "node:crypto";

import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import type { ConsentLog, GdprConfig } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { locales, type Locale } from "@/i18n";
import { gdprRepository, type ConsentStatsRow } from "@/lib/repositories/gdpr.repository";
import type { PublicGdprBannerDto, GdprBannerPosition } from "@/lib/types/gdpr-public";
import type { ConsentPostBody, ConsentLogFilterInput, GdprConfigPatchInput } from "@/lib/validations/gdpr.schema";
import { bannerPositionSchema } from "@/lib/validations/gdpr.schema";
import { sanitizeHtml } from "@/lib/utils/sanitize-html";

function serializeRow<T extends object>(row: T): unknown {
  return JSON.parse(JSON.stringify(row)) as unknown;
}

function revalidatePolicyPages(): void {
  for (const loc of locales) {
    revalidatePath(`/${loc}/cookie-policy`);
    revalidatePath(`/${loc}/privacy-policy`);
  }
}

function toPrismaUpdate(patch: GdprConfigPatchInput): Prisma.GdprConfigUpdateInput {
  const u: Prisma.GdprConfigUpdateInput = {};
  if (patch.bannerActive !== undefined) u.bannerActive = patch.bannerActive;
  if (patch.bannerPosition !== undefined) u.bannerPosition = patch.bannerPosition;
  if (patch.titleAz !== undefined) u.titleAz = patch.titleAz;
  if (patch.titleEn !== undefined) u.titleEn = patch.titleEn;
  if (patch.titleRu !== undefined) u.titleRu = patch.titleRu;
  if (patch.descriptionAz !== undefined) u.descriptionAz = patch.descriptionAz;
  if (patch.descriptionEn !== undefined) u.descriptionEn = patch.descriptionEn;
  if (patch.descriptionRu !== undefined) u.descriptionRu = patch.descriptionRu;
  if (patch.necessaryLabelAz !== undefined) u.necessaryLabelAz = patch.necessaryLabelAz;
  if (patch.necessaryLabelEn !== undefined) u.necessaryLabelEn = patch.necessaryLabelEn;
  if (patch.necessaryLabelRu !== undefined) u.necessaryLabelRu = patch.necessaryLabelRu;
  if (patch.necessaryDescAz !== undefined) u.necessaryDescAz = patch.necessaryDescAz;
  if (patch.necessaryDescEn !== undefined) u.necessaryDescEn = patch.necessaryDescEn;
  if (patch.necessaryDescRu !== undefined) u.necessaryDescRu = patch.necessaryDescRu;
  if (patch.analyticsLabelAz !== undefined) u.analyticsLabelAz = patch.analyticsLabelAz;
  if (patch.analyticsLabelEn !== undefined) u.analyticsLabelEn = patch.analyticsLabelEn;
  if (patch.analyticsLabelRu !== undefined) u.analyticsLabelRu = patch.analyticsLabelRu;
  if (patch.analyticsDescAz !== undefined) u.analyticsDescAz = patch.analyticsDescAz;
  if (patch.analyticsDescEn !== undefined) u.analyticsDescEn = patch.analyticsDescEn;
  if (patch.analyticsDescRu !== undefined) u.analyticsDescRu = patch.analyticsDescRu;
  if (patch.marketingLabelAz !== undefined) u.marketingLabelAz = patch.marketingLabelAz;
  if (patch.marketingLabelEn !== undefined) u.marketingLabelEn = patch.marketingLabelEn;
  if (patch.marketingLabelRu !== undefined) u.marketingLabelRu = patch.marketingLabelRu;
  if (patch.marketingDescAz !== undefined) u.marketingDescAz = patch.marketingDescAz;
  if (patch.marketingDescEn !== undefined) u.marketingDescEn = patch.marketingDescEn;
  if (patch.marketingDescRu !== undefined) u.marketingDescRu = patch.marketingDescRu;
  if (patch.cookiePolicyAz !== undefined) u.cookiePolicyAz = patch.cookiePolicyAz ? sanitizeHtml(patch.cookiePolicyAz) : "";
  if (patch.cookiePolicyEn !== undefined) u.cookiePolicyEn = patch.cookiePolicyEn ? sanitizeHtml(patch.cookiePolicyEn) : null;
  if (patch.cookiePolicyRu !== undefined) u.cookiePolicyRu = patch.cookiePolicyRu ? sanitizeHtml(patch.cookiePolicyRu) : null;
  if (patch.privacyPolicyAz !== undefined) u.privacyPolicyAz = patch.privacyPolicyAz ? sanitizeHtml(patch.privacyPolicyAz) : "";
  if (patch.privacyPolicyEn !== undefined) u.privacyPolicyEn = patch.privacyPolicyEn ? sanitizeHtml(patch.privacyPolicyEn) : null;
  if (patch.privacyPolicyRu !== undefined) u.privacyPolicyRu = patch.privacyPolicyRu ? sanitizeHtml(patch.privacyPolicyRu) : null;
  return u;
}

function pickLocalized(
  locale: Locale,
  az: string,
  en: string | null | undefined,
  ru: string | null | undefined,
): string {
  if (locale === "en") return (en ?? az).trim() || az;
  if (locale === "ru") return (ru ?? az).trim() || az;
  return az;
}

function parseBannerPosition(raw: string): GdprBannerPosition {
  const p = bannerPositionSchema.safeParse(raw);
  return p.success ? p.data : "bottom";
}

export function hashIpForConsent(ip: string): string {
  return createHash("sha256").update(ip, "utf8").digest("hex");
}

export function clientIpFromRequest(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip")?.trim() ??
    "unknown"
  );
}

async function getGdprConfig(): Promise<GdprConfig> {
  return gdprRepository.getGdprConfig();
}

async function getGdprConfigForPublic(locale: string): Promise<PublicGdprBannerDto> {
  const loc = (locales as readonly string[]).includes(locale) ? (locale as Locale) : "az";
  const row = await gdprRepository.getGdprConfig();
  return {
    bannerActive: row.bannerActive,
    bannerPosition: parseBannerPosition(row.bannerPosition),
    title: pickLocalized(loc, row.titleAz, row.titleEn, row.titleRu),
    description: pickLocalized(loc, row.descriptionAz, row.descriptionEn, row.descriptionRu),
    necessaryLabel: pickLocalized(loc, row.necessaryLabelAz, row.necessaryLabelEn, row.necessaryLabelRu),
    necessaryDesc: pickLocalized(loc, row.necessaryDescAz, row.necessaryDescEn, row.necessaryDescRu),
    analyticsLabel: pickLocalized(loc, row.analyticsLabelAz, row.analyticsLabelEn, row.analyticsLabelRu),
    analyticsDesc: pickLocalized(loc, row.analyticsDescAz, row.analyticsDescEn, row.analyticsDescRu),
    marketingLabel: pickLocalized(loc, row.marketingLabelAz, row.marketingLabelEn, row.marketingLabelRu),
    marketingDesc: pickLocalized(loc, row.marketingDescAz, row.marketingDescEn, row.marketingDescRu),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function updateGdprConfig(
  patch: GdprConfigPatchInput,
  adminId: string,
  ip?: string,
): Promise<GdprConfig> {
  const before = serializeRow(await gdprRepository.getGdprConfig());
  const updated = await gdprRepository.updateGdprConfig(toPrismaUpdate(patch));
  const after = serializeRow(updated);
  logAction(adminId, AuditAction.GDPR_CONFIG_UPDATE, "gdpr", before, after, ip);
  revalidatePolicyPages();
  return updated;
}

async function logConsent(body: ConsentPostBody, request: NextRequest): Promise<ConsentLog> {
  const ip = clientIpFromRequest(request);
  const ipHash = hashIpForConsent(ip);
  return gdprRepository.createConsentLog({
    ipHash,
    necessary: body.necessary,
    analytics: body.analytics,
    marketing: body.marketing,
    userAgent: body.userAgent ?? null,
    locale: body.locale ?? null,
  });
}

async function getConsentLogs(query: ConsentLogFilterInput): Promise<{
  data: ConsentLog[];
  total: number;
}> {
  const where: Prisma.ConsentLogWhereInput = {};
  if (query.analytics !== undefined) where.analytics = query.analytics;
  if (query.marketing !== undefined) where.marketing = query.marketing;
  const skip = (query.page - 1) * query.limit;
  const [data, total] = await Promise.all([
    gdprRepository.getConsentLogs({ where, skip, take: query.limit }),
    gdprRepository.countConsentLogs(where),
  ]);
  return { data, total };
}

export type ConsentStatsDto = {
  total: number;
  allAccepted: number;
  necessaryOnly: number;
  custom: number;
  analyticsRate: number;
  marketingRate: number;
};

function toStatsDto(row: ConsentStatsRow): ConsentStatsDto {
  const total = row.total;
  return {
    total,
    allAccepted: row.allAccepted,
    necessaryOnly: row.necessaryOnly,
    custom: row.custom,
    analyticsRate: total ? row.analyticsTrue / total : 0,
    marketingRate: total ? row.marketingTrue / total : 0,
  };
}

async function getConsentStats(): Promise<ConsentStatsDto> {
  const row = await gdprRepository.getConsentStats();
  return toStatsDto(row);
}

export const gdprService = {
  getGdprConfig,
  getGdprConfigForPublic,
  updateGdprConfig,
  logConsent,
  getConsentLogs,
  getConsentStats,
};
