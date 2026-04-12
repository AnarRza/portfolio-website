/**
 * @file nav-footer.service.ts
 * @description Navbar/footer singleton business logic, localization for public reads, audit + cache revalidation on writes.
 *
 * WHY: Keeps route handlers thin; centralizes merge rules for PATCH payloads.
 * HOW: Repository → Zod parse → Prisma update → `logAction` → `revalidatePath` for locales + public API paths.
 * ALTERNATIVES: GraphQL (rejected: REST already established in codebase).
 *
 * @dependencies @/lib/repositories/nav-footer.repository, @/lib/validations/nav-footer.schema, @/lib/audit/log, next/cache
 * @sideEffects DB update, audit log, revalidatePath
 */

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import type { FooterConfig, NavbarConfig } from "@prisma/client";
import { z } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { locales } from "@/i18n";
import { buildPublicFooterDto, buildPublicNavbarDto } from "@/lib/nav-footer/public-dto";
import { navFooterRepository } from "@/lib/repositories/nav-footer.repository";
import { FooterConfigPatchSchema, NavbarConfigPatchSchema } from "@/lib/validations/nav-footer.schema";

import type { PublicFooterDto, PublicNavbarDto } from "@/lib/types/nav-footer-public";

const NAV_TARGET = "navbar";
const FOOT_TARGET = "footer";

export type {
  PublicFooterColumn,
  PublicFooterDto,
  PublicFooterLink,
  PublicNavLink,
  PublicNavbarDto,
  PublicSocialLink,
} from "@/lib/types/nav-footer-public";

function serializeRow<T extends object>(row: T): unknown {
  return JSON.parse(JSON.stringify(row)) as unknown;
}

function revalidateAllNavPaths(): void {
  revalidatePath("/");
  revalidatePath("/api/navbar-config");
  revalidatePath("/api/footer-config");
  for (const loc of locales) {
    revalidatePath(`/${loc}`);
  }
}

function toNavbarPrismaUpdate(
  p: z.infer<typeof NavbarConfigPatchSchema>,
): Prisma.NavbarConfigUpdateInput {
  const u: Prisma.NavbarConfigUpdateInput = {};
  if (p.logoType !== undefined) u.logoType = p.logoType;
  if (p.logoText !== undefined) {
    u.logoText =
      p.logoText === null
        ? Prisma.JsonNull
        : (p.logoText as unknown as Prisma.InputJsonValue);
  }
  if (p.logoImageUrl !== undefined) u.logoImageUrl = p.logoImageUrl;
  if (p.logoAlt !== undefined) u.logoAlt = p.logoAlt;
  if (p.links !== undefined) {
    u.links = p.links as unknown as Prisma.InputJsonValue;
  }
  if (p.ctaLabel !== undefined) {
    u.ctaLabel = p.ctaLabel as unknown as Prisma.InputJsonValue;
  }
  if (p.ctaUrl !== undefined) u.ctaUrl = p.ctaUrl;
  if (p.ctaStyle !== undefined) u.ctaStyle = p.ctaStyle;
  if (p.ctaVisible !== undefined) u.ctaVisible = p.ctaVisible;
  if (p.announcementActive !== undefined) u.announcementActive = p.announcementActive;
  if (p.announcementText !== undefined) {
    u.announcementText = p.announcementText as unknown as Prisma.InputJsonValue;
  }
  if (p.announcementUrl !== undefined) u.announcementUrl = p.announcementUrl;
  if (p.announcementColor !== undefined) u.announcementColor = p.announcementColor;
  if (p.announcementClosable !== undefined) u.announcementClosable = p.announcementClosable;
  if (p.isSticky !== undefined) u.isSticky = p.isSticky;
  if (p.transparentHero !== undefined) u.transparentHero = p.transparentHero;
  return u;
}

function toFooterPrismaUpdate(
  p: z.infer<typeof FooterConfigPatchSchema>,
): Prisma.FooterConfigUpdateInput {
  const u: Prisma.FooterConfigUpdateInput = {};
  if (p.logoType !== undefined) u.logoType = p.logoType;
  if (p.logoText !== undefined) {
    u.logoText =
      p.logoText === null
        ? Prisma.JsonNull
        : (p.logoText as unknown as Prisma.InputJsonValue);
  }
  if (p.logoImageUrl !== undefined) u.logoImageUrl = p.logoImageUrl;
  if (p.aboutText !== undefined) {
    u.aboutText = p.aboutText as unknown as Prisma.InputJsonValue;
  }
  if (p.columns !== undefined) {
    u.columns = p.columns as unknown as Prisma.InputJsonValue;
  }
  if (p.socialLinks !== undefined) {
    u.socialLinks = p.socialLinks as unknown as Prisma.InputJsonValue;
  }
  if (p.showNewsletter !== undefined) u.showNewsletter = p.showNewsletter;
  if (p.newsletterTitle !== undefined) {
    u.newsletterTitle = p.newsletterTitle as unknown as Prisma.InputJsonValue;
  }
  if (p.newsletterPlaceholder !== undefined) {
    u.newsletterPlaceholder = p.newsletterPlaceholder as unknown as Prisma.InputJsonValue;
  }
  if (p.copyrightText !== undefined) {
    u.copyrightText = p.copyrightText as unknown as Prisma.InputJsonValue;
  }
  if (p.bottomLinks !== undefined) {
    u.bottomLinks = p.bottomLinks as unknown as Prisma.InputJsonValue;
  }
  if (p.footerStyle !== undefined) u.footerStyle = p.footerStyle;
  return u;
}

async function getNavbarConfig(): Promise<NavbarConfig> {
  return navFooterRepository.getNavbarConfig();
}

async function getFooterConfig(): Promise<FooterConfig> {
  return navFooterRepository.getFooterConfig();
}

async function updateNavbarConfig(
  body: unknown,
  adminId: string,
  ip?: string,
): Promise<NavbarConfig> {
  const parsed = NavbarConfigPatchSchema.parse(body);
  const before = await navFooterRepository.getNavbarConfig();
  const updated = await navFooterRepository.updateNavbarConfig(toNavbarPrismaUpdate(parsed));
  logAction(
    adminId,
    AuditAction.NAVBAR_UPDATE,
    NAV_TARGET,
    serializeRow(before),
    serializeRow(updated),
    ip,
  );
  revalidateAllNavPaths();
  return updated;
}

async function updateFooterConfig(
  body: unknown,
  adminId: string,
  ip?: string,
): Promise<FooterConfig> {
  const parsed = FooterConfigPatchSchema.parse(body);
  const before = await navFooterRepository.getFooterConfig();
  const updated = await navFooterRepository.updateFooterConfig(toFooterPrismaUpdate(parsed));
  logAction(
    adminId,
    AuditAction.FOOTER_UPDATE,
    FOOT_TARGET,
    serializeRow(before),
    serializeRow(updated),
    ip,
  );
  revalidateAllNavPaths();
  return updated;
}

async function getNavbarForPublicAsync(locale: string): Promise<PublicNavbarDto> {
  const row = await navFooterRepository.getNavbarConfig();
  return buildPublicNavbar(row, locale);
}

function buildPublicNavbar(row: NavbarConfig, locale: string): PublicNavbarDto {
  return buildPublicNavbarDto(row, locale);
}

async function getFooterForPublicAsync(locale: string): Promise<PublicFooterDto> {
  const row = await navFooterRepository.getFooterConfig();
  return buildPublicFooter(row, locale);
}

function buildPublicFooter(row: FooterConfig, locale: string): PublicFooterDto {
  return buildPublicFooterDto(row, locale);
}

export const navFooterService = {
  getNavbarConfig,
  getFooterConfig,
  updateNavbarConfig,
  updateFooterConfig,
  getNavbarForPublicAsync,
  buildPublicNavbar,
  getFooterForPublicAsync,
  buildPublicFooter,
};
