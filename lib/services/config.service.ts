

import type { Prisma, SiteConfig } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { configRepository } from "@/lib/repositories/config.repository";

const SITE_DEFAULTS: Record<string, unknown> = {
  version: 1,
  siteName: "Portfolio",
  siteUrl: "",
  maintenanceMode: false,
};

async function getSiteConfig(): Promise<Record<string, unknown>> {
  const rows = await configRepository.getAll();
  const fromDb: Record<string, unknown> = {};
  for (const row of rows) {
    fromDb[row.key] = row.value as unknown;
  }
  return { ...SITE_DEFAULTS, ...fromDb };
}

async function updateConfig(
  key: string,
  value: Prisma.InputJsonValue,
  adminId: string,
  ip?: string,
  meta?: Partial<Pick<SiteConfig, "group" | "label" | "type">>,
): Promise<SiteConfig> {
  const before = await configRepository.get(key);
  const updated = await configRepository.set(key, value, meta);
  logAction(
    adminId,
    AuditAction.CONFIG_UPDATE,
    key,
    before ? { value: before.value } : undefined,
    { value: updated.value },
    ip,
  );
  return updated;
}

async function getHeroDocumentJson(): Promise<Record<string, unknown>> {
  const rows = await configRepository.getGroup("hero");
  const doc: Record<string, unknown> = {};
  for (const row of rows) {
    const suffix = row.key.startsWith("hero.") ? row.key.slice(5) : row.key;
    doc[suffix] = row.value as unknown;
  }
  return doc;
}

const HERO_DOC_KEYS = ["profile", "content", "socialMedia", "appearance"] as const;

async function getConfigValue(key: string): Promise<unknown | null> {
  const row = await configRepository.get(key);
  return row?.value ?? null;
}

/** SiteConfig row shape for pages that expect `{ value }`. */
async function get(key: string): Promise<{ value: unknown } | null> {
  const row = await configRepository.get(key);
  return row ? { value: row.value } : null;
}

async function saveHeroDocumentFromAdmin(
  body: Record<string, unknown>,
): Promise<void> {
  for (const k of HERO_DOC_KEYS) {
    const v = body[k];
    if (v !== undefined && v !== null && typeof v === "object") {
      await configRepository.set(`hero.${k}`, v as Prisma.InputJsonValue, {
        group: "hero",
        label: `Hero ${k}`,
        type: "json",
      });
    }
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

type HeroLocaleStrings = { az: string; en: string; ru: string };

function asHeroLocaleStrings(v: unknown): HeroLocaleStrings {
  if (typeof v === "string") {
    const t = v.trim();
    return { az: t, en: t, ru: t };
  }
  if (!isRecord(v)) return { az: "", en: "", ru: "" };
  return {
    az: typeof v.az === "string" ? v.az : "",
    en: typeof v.en === "string" ? v.en : "",
    ru: typeof v.ru === "string" ? v.ru : "",
  };
}

function hasAnyLocale(s: HeroLocaleStrings): boolean {
  return Boolean(s.az.trim() || s.en.trim() || s.ru.trim());
}

/**
 * After Ana səhifə → Hero saves flat SiteConfig keys (`hero.name`, `hero.cta`, …),
 * rebuild `hero.profile` / `hero.content` so `getHeroDocumentJson()` matches `HeroData`
 * (same shape as `/api/admin/hero` and the public home page).
 */
async function syncHeroLegacyDocumentFromFlatAdminKeys(
  adminId: string,
  ip?: string,
): Promise<void> {
  const doc = await getHeroDocumentJson();

  const existingProfile = isRecord(doc.profile) ? { ...doc.profile } : {};
  const existingContent = isRecord(doc.content) ? { ...doc.content } : {};

  const nameL = asHeroLocaleStrings(doc.name);
  const photo = typeof doc.photo === "string" ? doc.photo.trim() : "";

  const statsRaw = Array.isArray(doc.stats) ? doc.stats : [];
  const statValue = (idx: number): number | undefined => {
    const row = statsRaw[idx];
    if (!isRecord(row)) return undefined;
    const n =
      typeof row.value === "number"
        ? row.value
        : Number.parseInt(String(row.value ?? ""), 10);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
  };
  const yearsExperience = statValue(0);
  const projectsCompleted = statValue(1);

  const newProfile: Record<string, unknown> = { ...existingProfile };
  if (hasAnyLocale(nameL)) newProfile.name = nameL;
  if (photo) {
    newProfile.avatar = photo;
    newProfile.image = photo;
  }
  if (yearsExperience !== undefined) newProfile.yearsExperience = yearsExperience;
  if (projectsCompleted !== undefined)
    newProfile.projectsCompleted = projectsCompleted;

  const bioL = asHeroLocaleStrings(doc.bio);
  const roles = Array.isArray(doc.roles)
    ? doc.roles
        .map((x) => (typeof x === "string" ? x.trim() : ""))
        .filter(Boolean)
    : [];
  const titleFromRole = roles[0]?.trim() ?? "";

  const ctaRows = Array.isArray(doc.cta) ? doc.cta : [];
  type ParsedCta = { label: unknown; url: string; style: string };
  const parsedCtas: ParsedCta[] = ctaRows.map((row) => {
    if (!isRecord(row)) {
      return { label: undefined, url: "", style: "primary" };
    }
    const styleRaw = row.style;
    const style =
      styleRaw === "secondary" || styleRaw === "ghost" ? styleRaw : "primary";
    return {
      label: row.label,
      url: typeof row.url === "string" ? row.url : "",
      style,
    };
  });
  const primaryCta =
    parsedCtas.find((c) => c.style === "primary") ?? parsedCtas[0];
  const secondaryCta =
    parsedCtas.find((c) => c.style === "secondary" || c.style === "ghost") ??
    parsedCtas[1];

  const newContent: Record<string, unknown> = { ...existingContent };
  if (hasAnyLocale(bioL)) newContent.bio = bioL;
  if (titleFromRole) {
    newContent.title = {
      az: titleFromRole,
      en: titleFromRole,
      ru: titleFromRole,
    };
  }
  if (primaryCta) {
    const lab = asHeroLocaleStrings(primaryCta.label);
    if (hasAnyLocale(lab)) newContent.ctaPrimary = lab;
    if (primaryCta.url.trim()) newContent.ctaPrimaryUrl = primaryCta.url.trim();
  }
  if (secondaryCta) {
    const lab = asHeroLocaleStrings(secondaryCta.label);
    if (hasAnyLocale(lab)) newContent.ctaSecondary = lab;
    if (secondaryCta.url.trim())
      newContent.ctaSecondaryUrl = secondaryCta.url.trim();
  }

  await updateConfig(
    "hero.profile",
    newProfile as Prisma.InputJsonValue,
    adminId,
    ip,
    { group: "hero", label: "Hero profile", type: "json" },
  );
  await updateConfig(
    "hero.content",
    newContent as Prisma.InputJsonValue,
    adminId,
    ip,
    { group: "hero", label: "Hero content", type: "json" },
  );
}

export const configService = {
  getSiteConfig,
  getConfigValue,
  get,
  updateConfig,
  getHeroDocumentJson,
  saveHeroDocumentFromAdmin,
  syncHeroLegacyDocumentFromFlatAdminKeys,
};
