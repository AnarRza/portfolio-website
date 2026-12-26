import type { FooterConfig, NavbarConfig, Prisma } from "@prisma/client";

import { createOrGetExisting, prisma } from "@/lib/db/prisma";

const NAVBAR_ID = "navbar";
const FOOTER_ID = "footer";

const navbarDefaults: Prisma.NavbarConfigCreateInput = {
  id: NAVBAR_ID,
  logoType: "text",
  logoText: { az: "Portfolio", en: "Portfolio", ru: "Портфолио" },
  logoImageUrl: null,
  logoAlt: null,
  links: [],
  ctaLabel: { az: "İşə başlayaq", en: "Get Started", ru: "Начать" },
  ctaUrl: "/contact",
  ctaStyle: "primary",
  ctaVisible: true,
  announcementActive: false,
  announcementText: { az: "", en: "", ru: "" },
  announcementUrl: null,
  announcementColor: null,
  announcementClosable: true,
  isSticky: true,
  transparentHero: true,
};

const footerDefaults: Prisma.FooterConfigCreateInput = {
  id: FOOTER_ID,
  logoType: "text",
  logoText: { az: "Portfolio", en: "Portfolio", ru: "Портфолио" },
  logoImageUrl: null,
  aboutText: { az: "", en: "", ru: "" },
  columns: [],
  socialLinks: [],
  showNewsletter: true,
  newsletterTitle: {
    az: "Newsletter",
    en: "Newsletter",
    ru: "Рассылка",
  },
  newsletterPlaceholder: {
    az: "E-poçt",
    en: "Your email",
    ru: "Email",
  },
  copyrightText: {
    az: "© {year}. Bütün hüquqlar qorunur.",
    en: "© {year}. All rights reserved.",
    ru: "© {year}. Все права защищены.",
  },
  bottomLinks: [],
  footerStyle: "dark",
};

async function ensureNavbarRow(): Promise<NavbarConfig> {
  const existing = await prisma.navbarConfig.findUnique({ where: { id: NAVBAR_ID } });
  if (existing) return existing;
  return createOrGetExisting(
    () => prisma.navbarConfig.create({ data: navbarDefaults }),
    () => prisma.navbarConfig.findUniqueOrThrow({ where: { id: NAVBAR_ID } }),
  );
}

async function ensureFooterRow(): Promise<FooterConfig> {
  const existing = await prisma.footerConfig.findUnique({ where: { id: FOOTER_ID } });
  if (existing) return existing;
  return createOrGetExisting(
    () => prisma.footerConfig.create({ data: footerDefaults }),
    () => prisma.footerConfig.findUniqueOrThrow({ where: { id: FOOTER_ID } }),
  );
}

async function getNavbarConfig(): Promise<NavbarConfig> {
  return ensureNavbarRow();
}

async function updateNavbarConfig(
  data: Prisma.NavbarConfigUpdateInput,
): Promise<NavbarConfig> {
  await ensureNavbarRow();
  return prisma.navbarConfig.update({
    where: { id: NAVBAR_ID },
    data,
  });
}

async function getFooterConfig(): Promise<FooterConfig> {
  return ensureFooterRow();
}

async function updateFooterConfig(
  data: Prisma.FooterConfigUpdateInput,
): Promise<FooterConfig> {
  await ensureFooterRow();
  return prisma.footerConfig.update({
    where: { id: FOOTER_ID },
    data,
  });
}

export const navFooterRepository = {
  getNavbarConfig,
  updateNavbarConfig,
  getFooterConfig,
  updateFooterConfig,
};
