/**
 * @file public-dto.ts
 * @description Pure functions: DB-shaped navbar/footer rows → localized public DTOs (no Prisma client / no next/cache).
 *
 * WHY: Client preview + server service must share identical mapping without bundling server-only deps.
 * HOW: Zod-safeParse for JSON arrays; recursive nav link mapping with hidden filter.
 * ALTERNATIVES: Duplicate mapping in service vs client (rejected: drift risk).
 *
 * @dependencies zod, @/lib/validations/nav-footer.schema, @/lib/types/nav-footer-public
 * @sideEffects none
 */

import { z } from "zod";

import type {
  PublicFooterColumn,
  PublicFooterDto,
  PublicFooterLink,
  PublicNavLink,
  PublicNavbarDto,
  PublicSocialLink,
} from "@/lib/types/nav-footer-public";
import {
  NavLinkSchema,
  type FooterLinkInput,
  type NavLinkInput,
} from "@/lib/validations/nav-footer.schema";

export function pickLocalized(obj: unknown, locale: string): string {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return "";
  const o = obj as Record<string, string>;
  const v = o[locale] ?? o.az ?? o.en ?? o.ru;
  return typeof v === "string" ? v : "";
}

function parseLinks(raw: unknown): NavLinkInput[] {
  const res = NavLinkSchema.array().safeParse(raw);
  return res.success ? res.data : [];
}

function mapNavLink(link: NavLinkInput, locale: string): PublicNavLink | null {
  if (link.hidden) return null;
  const label =
    pickLocalized({ az: link.labelAz, en: link.labelEn, ru: link.labelRu }, locale) ||
    link.labelAz;
  const out: PublicNavLink = {
    id: link.id,
    label,
    url: link.url,
    newTab: link.newTab,
    ...(link.icon ? { icon: link.icon } : {}),
  };
  if (link.children?.length) {
    const kids = link.children
      .map((c) => mapNavLink(c, locale))
      .filter((x): x is PublicNavLink => !!x);
    if (kids.length) out.children = kids;
  }
  return out;
}

function mapFooterLink(link: FooterLinkInput, locale: string): PublicFooterLink {
  return {
    id: link.id,
    label:
      pickLocalized({ az: link.labelAz, en: link.labelEn, ru: link.labelRu }, locale) ||
      link.labelAz,
    url: link.url,
    newTab: link.newTab,
  };
}

export type NavbarRowLike = {
  logoType: string;
  logoText: unknown;
  logoImageUrl: string | null;
  logoAlt: string | null;
  links: unknown;
  ctaLabel: unknown;
  ctaUrl: string | null;
  ctaStyle: string;
  ctaVisible: boolean;
  announcementActive: boolean;
  announcementText: unknown;
  announcementUrl: string | null;
  announcementColor: string | null;
  announcementClosable: boolean;
  isSticky: boolean;
  transparentHero: boolean;
};

export function buildPublicNavbarDto(row: NavbarRowLike, locale: string): PublicNavbarDto {
  const linksRaw = parseLinks(row.links);
  const logoType = row.logoType === "image" ? "image" : "text";
  const logoLabel = pickLocalized(row.logoText, locale);
  const ctaStyle =
    row.ctaStyle === "secondary" || row.ctaStyle === "ghost" ? row.ctaStyle : "primary";

  return {
    logoType,
    logoLabel,
    logoImageUrl: row.logoImageUrl,
    logoAlt: row.logoAlt,
    links: linksRaw.map((l) => mapNavLink(l, locale)).filter((x): x is PublicNavLink => !!x),
    cta: {
      label: pickLocalized(row.ctaLabel, locale),
      url: row.ctaUrl,
      style: ctaStyle,
      visible: row.ctaVisible,
    },
    announcement: {
      active: row.announcementActive,
      text: pickLocalized(row.announcementText, locale),
      url: row.announcementUrl,
      color: row.announcementColor,
      closable: row.announcementClosable,
    },
    isSticky: row.isSticky,
    transparentHero: row.transparentHero,
  };
}

export type FooterRowLike = {
  logoType: string;
  logoText: unknown;
  logoImageUrl: string | null;
  aboutText: unknown;
  columns: unknown;
  socialLinks: unknown;
  showNewsletter: boolean;
  newsletterTitle: unknown;
  newsletterPlaceholder: unknown;
  copyrightText: unknown;
  bottomLinks: unknown;
  footerStyle: string;
};

export function buildPublicFooterDto(row: FooterRowLike, locale: string): PublicFooterDto {
  const logoType = row.logoType === "image" ? "image" : "text";
  const logoLabel = pickLocalized(row.logoText, locale);
  const columnsRaw = z
    .array(
      z.object({
        id: z.string(),
        titleAz: z.string(),
        titleEn: z.string().optional(),
        titleRu: z.string().optional(),
        links: z.array(
          z.object({
            id: z.string(),
            labelAz: z.string(),
            labelEn: z.string().optional(),
            labelRu: z.string().optional(),
            url: z.string(),
            newTab: z.boolean(),
          }),
        ),
      }),
    )
    .safeParse(row.columns);

  const columns: PublicFooterColumn[] = columnsRaw.success
    ? columnsRaw.data.map((c) => ({
        id: c.id,
        title:
          pickLocalized({ az: c.titleAz, en: c.titleEn, ru: c.titleRu }, locale) || c.titleAz,
        links: c.links.map((l) => mapFooterLink(l, locale)),
      }))
    : [];

  const socialParse = z
    .array(
      z.object({
        id: z.string().optional(),
        platform: z.string(),
        icon: z.string(),
        url: z.string(),
      }),
    )
    .safeParse(row.socialLinks);
  const socialLinks: PublicSocialLink[] = socialParse.success
    ? socialParse.data.map((s, idx) => ({
        id: s.id && s.id.length > 0 ? s.id : `soc-${idx}`,
        platform: s.platform,
        icon: s.icon,
        url: s.url,
      }))
    : [];

  const bottomParse = z
    .array(
      z.object({
        id: z.string(),
        labelAz: z.string(),
        labelEn: z.string().optional(),
        labelRu: z.string().optional(),
        url: z.string(),
        newTab: z.boolean(),
      }),
    )
    .safeParse(row.bottomLinks);
  const bottomLinks: PublicFooterLink[] = bottomParse.success
    ? bottomParse.data.map((l) => mapFooterLink(l, locale))
    : [];

  const footerStyle =
    row.footerStyle === "light" || row.footerStyle === "brand" ? row.footerStyle : "dark";

  return {
    logoType,
    logoLabel,
    logoImageUrl: row.logoImageUrl,
    about: pickLocalized(row.aboutText, locale),
    columns,
    socialLinks,
    newsletter: {
      show: row.showNewsletter,
      title: pickLocalized(row.newsletterTitle, locale),
      placeholder: pickLocalized(row.newsletterPlaceholder, locale),
    },
    copyright: pickLocalized(row.copyrightText, locale),
    bottomLinks,
    footerStyle,
  };
}
