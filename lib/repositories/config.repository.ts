// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: SiteConfig key/value + NavbarConfig rows behind one API
// ⚡ WHY THIS APPROACH: upsert for config keys; transaction replace for full navbar list
// 🔄 ALTERNATIVES: EAV only vs navbar as JSON blob (rejected: schema already normalized)
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { NavbarConfig, Prisma, SiteConfig } from "@prisma/client";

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

async function getNavbarLinks(): Promise<NavbarConfig[]> {
  return prisma.navbarConfig.findMany({
    orderBy: { order: "asc" },
  });
}

async function setNavbarLinks(
  links: Prisma.NavbarConfigCreateManyInput[],
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await tx.navbarConfig.deleteMany({});
    if (links.length > 0) {
      await tx.navbarConfig.createMany({ data: links });
    }
  });
}

export const configRepository = {
  get,
  set,
  getGroup,
  getAll,
  getNavbarLinks,
  setNavbarLinks,
};
