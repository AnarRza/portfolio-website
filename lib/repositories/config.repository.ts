// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: SiteConfig key/value store for brand, hero, and app settings.
// ⚡ WHY THIS APPROACH: upsert for config keys by string id.
// 🔄 ALTERNATIVES: Single JSON document per group (rejected: existing keys already granular).
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Prisma, SiteConfig } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

const DEFAULT_SITE_META = {
  group: "app",
  type: "json",
} as const;

async function get(key: string): Promise<SiteConfig | null> {
  return prisma.siteConfig.findUnique({ where: { key } });
}

async function set(
  key: string,
  value: Prisma.InputJsonValue,
  meta?: Partial<Pick<SiteConfig, "group" | "label" | "type">>,
): Promise<SiteConfig> {
  const group = meta?.group ?? DEFAULT_SITE_META.group;
  const label = meta?.label ?? key;
  const type = meta?.type ?? DEFAULT_SITE_META.type;

  return prisma.siteConfig.upsert({
    where: { key },
    create: { key, value, group, label, type },
    update: { value },
  });
}

async function getGroup(group: string): Promise<SiteConfig[]> {
  return prisma.siteConfig.findMany({
    where: { group },
    orderBy: { key: "asc" },
  });
}

async function getAll(): Promise<SiteConfig[]> {
  return prisma.siteConfig.findMany({
    orderBy: [{ group: "asc" }, { key: "asc" }],
  });
}

export const configRepository = {
  get,
  set,
  getGroup,
  getAll,
};
