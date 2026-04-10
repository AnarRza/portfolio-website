

import type { Prisma, SiteConfig } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { configRepository } from "@/lib/repositories/config.repository";

const NAVBAR_DEFAULT_BRAND = {
  az: "Portfolio",
  en: "Portfolio",
  ru: "Портфолио",
};

const NAVBAR_DEFAULT_CTA = {
  text: {
    az: "İşə başlayaq",
    en: "Get Started",
    ru: "Начать",
  },
  href: "/contact",
  enabled: true,
};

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

async function getNavbarDocumentJson(): Promise<Record<string, unknown>> {
  const brandRow = await configRepository.get("navbar.brand");
  const ctaRow = await configRepository.get("navbar.cta");
  const links = await configRepository.getNavbarLinks();

  const brand =
    brandRow?.value && typeof brandRow.value === "object"
      ? brandRow.value
      : NAVBAR_DEFAULT_BRAND;
  const cta =
    ctaRow?.value && typeof ctaRow.value === "object"
      ? ctaRow.value
      : NAVBAR_DEFAULT_CTA;

  const menuItems = links.map((l) => ({
    id: l.id,
    label: l.label,
    href: l.href,
    order: l.order,
    enabled: l.isActive,
  }));

  return {
    brand,
    menuItems,
    cta,
  };
}

async function saveNavbarDocumentFromAdmin(
  body: Record<string, unknown>,
  adminId: string,
  ip?: string,
): Promise<void> {
  const brand = body.brand;
  const cta = body.cta;
  const menuItems = body.menuItems;

  if (brand && typeof brand === "object") {
    await configRepository.set("navbar.brand", brand as Prisma.InputJsonValue, {
      group: "navbar",
      label: "Navbar brand",
      type: "json",
    });
  }
  if (cta && typeof cta === "object") {
    await configRepository.set("navbar.cta", cta as Prisma.InputJsonValue, {
      group: "navbar",
      label: "Navbar CTA",
      type: "json",
    });
  }
  if (Array.isArray(menuItems)) {
    const data: Prisma.NavbarConfigCreateManyInput[] = menuItems.map(
      (item: unknown, idx: number) => {
        const m = item as Record<string, unknown>;
        const label = m.label;
        const href = typeof m.href === "string" ? m.href : "/";
        const order = typeof m.order === "number" ? m.order : idx;
        const enabled = m.enabled !== false;
        return {
          label: label as Prisma.InputJsonValue,
          href,
          order,
          isActive: enabled,
          openNew: false,
        };
      },
    );
    await configRepository.setNavbarLinks(data);
  }

  logAction(adminId, AuditAction.NAVBAR_UPDATE, "navbar", undefined, { saved: true }, ip);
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
  getNavbarDocumentJson,
  saveNavbarDocumentFromAdmin,
  saveHeroDocumentFromAdmin,
};
