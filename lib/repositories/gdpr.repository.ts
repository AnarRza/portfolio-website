/**
 * @file gdpr.repository.ts
 * @description Prisma persistence for singleton `GdprConfig` and append-only `ConsentLog` rows.
 *
 * WHY: Isolates SQL/Prisma from HTTP handlers and business rules.
 * HOW: `ensureGdprRow` on reads; typed filters for log pagination + aggregate stats.
 * ALTERNATIVES: Raw SQL for stats (rejected: Prisma counts are clear enough at this scale).
 *
 * @dependencies @prisma/client, @/lib/db/prisma
 * @sideEffects Prisma reads/writes
 */

import type { ConsentLog, GdprConfig, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

const GDPR_ID = "gdpr";

const gdprDefaults: Prisma.GdprConfigCreateInput = {
  id: GDPR_ID,
  bannerActive: true,
  bannerPosition: "bottom",
  titleAz: "Məxfilik Seçimləriniz",
  titleEn: "Your privacy choices",
  titleRu: "Ваши настройки конфиденциальности",
  descriptionAz:
    "Bu saytda təcrübənizi yaxşılaşdırmaq, trafiki təhlil etmək və sosial şəbəkə inteqrasiyası üçün kukilər istifadə olunur.",
  descriptionEn:
    "We use cookies to improve your experience, analyze traffic, and enable social integrations.",
  descriptionRu:
    "Мы используем файлы cookie для улучшения работы сайта, аналитики и интеграций.",
  necessaryLabelAz: "Zəruri",
  necessaryLabelEn: "Necessary",
  necessaryLabelRu: "Необходимые",
  necessaryDescAz:
    "Saytın əsas işləməsi üçün tələb olunan kukilər (məsələn, təhlükəsizlik, şəbəkə idarəetməsi).",
  necessaryDescEn: "Required for core site operation (e.g. security, load balancing).",
  necessaryDescRu: "Необходимы для базовой работы сайта (безопасность, балансировка).",
  analyticsLabelAz: "Analitika",
  analyticsLabelEn: "Analytics",
  analyticsLabelRu: "Аналитика",
  analyticsDescAz: "Google Analytics 4 və Hotjar ilə anonim istifadə statistikası.",
  analyticsDescEn: "Anonymous usage statistics with Google Analytics 4 and Hotjar.",
  analyticsDescRu: "Анонимная статистика через Google Analytics 4 и Hotjar.",
  marketingLabelAz: "Marketinq",
  marketingLabelEn: "Marketing",
  marketingLabelRu: "Маркетинг",
  marketingDescAz: "Meta Pixel ilə reklam və ölçü kampaniyaları.",
  marketingDescEn: "Meta Pixel for advertising and measurement campaigns.",
  marketingDescRu: "Meta Pixel для рекламы и измерений.",
  cookiePolicyAz: "<p></p>",
  cookiePolicyEn: null,
  cookiePolicyRu: null,
  privacyPolicyAz: "<p></p>",
  privacyPolicyEn: null,
  privacyPolicyRu: null,
};

async function ensureGdprRow(): Promise<GdprConfig> {
  const existing = await prisma.gdprConfig.findUnique({ where: { id: GDPR_ID } });
  if (existing) return existing;
  return prisma.gdprConfig.create({ data: gdprDefaults });
}

async function getGdprConfig(): Promise<GdprConfig> {
  return ensureGdprRow();
}

async function updateGdprConfig(
  data: Prisma.GdprConfigUpdateInput,
): Promise<GdprConfig> {
  await ensureGdprRow();
  return prisma.gdprConfig.update({
    where: { id: GDPR_ID },
    data,
  });
}

async function createConsentLog(data: {
  ipHash: string;
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  userAgent?: string | null;
  locale?: string | null;
}): Promise<ConsentLog> {
  return prisma.consentLog.create({
    data: {
      ipHash: data.ipHash,
      necessary: data.necessary,
      analytics: data.analytics,
      marketing: data.marketing,
      userAgent: data.userAgent ?? null,
      locale: data.locale ?? null,
    },
  });
}

async function getConsentLogs(params: {
  where: Prisma.ConsentLogWhereInput;
  skip: number;
  take: number;
}): Promise<ConsentLog[]> {
  return prisma.consentLog.findMany({
    where: params.where,
    orderBy: { createdAt: "desc" },
    skip: params.skip,
    take: params.take,
  });
}

async function countConsentLogs(where: Prisma.ConsentLogWhereInput): Promise<number> {
  return prisma.consentLog.count({ where });
}

export type ConsentStatsRow = {
  total: number;
  allAccepted: number;
  necessaryOnly: number;
  custom: number;
  analyticsTrue: number;
  marketingTrue: number;
};

async function getConsentStats(): Promise<ConsentStatsRow> {
  const [
    total,
    allAccepted,
    necessaryOnly,
    analyticsTrue,
    marketingTrue,
  ] = await prisma.$transaction([
    prisma.consentLog.count(),
    prisma.consentLog.count({
      where: { necessary: true, analytics: true, marketing: true },
    }),
    prisma.consentLog.count({
      where: { necessary: true, analytics: false, marketing: false },
    }),
    prisma.consentLog.count({ where: { analytics: true } }),
    prisma.consentLog.count({ where: { marketing: true } }),
  ]);
  const custom = Math.max(0, total - allAccepted - necessaryOnly);
  return {
    total,
    allAccepted,
    necessaryOnly,
    custom,
    analyticsTrue,
    marketingTrue,
  };
}

export const gdprRepository = {
  getGdprConfig,
  updateGdprConfig,
  createConsentLog,
  getConsentLogs,
  countConsentLogs,
  getConsentStats,
};
