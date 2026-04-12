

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

export const configService = {
  getSiteConfig,
  getConfigValue,
  get,
  updateConfig,
  getHeroDocumentJson,
  saveHeroDocumentFromAdmin,
};
