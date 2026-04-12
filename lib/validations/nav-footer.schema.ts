/**
 * @file nav-footer.schema.ts
 * @description Zod schemas for navbar/footer singleton configs (admin PATCH + server guards).
 *
 * WHY: Single validation source for API bodies and recursive nav links.
 * HOW: `NavLinkSchema` uses `z.lazy` for `children`; refine blocks nested grandchildren.
 * ALTERNATIVES: JSON Schema (rejected: project standard is Zod).
 *
 * @dependencies zod
 * @sideEffects none
 */

import { z } from "zod";

export const LocaleTextSchema = z.object({
  az: z.string(),
  en: z.string().optional(),
  ru: z.string().optional(),
});

export type LocaleText = z.infer<typeof LocaleTextSchema>;

const NavLinkBaseSchema = z.object({
  id: z.string().min(1),
  labelAz: z.string(),
  labelEn: z.string().optional(),
  labelRu: z.string().optional(),
  url: z.string(),
  newTab: z.boolean(),
  hidden: z.boolean(),
  icon: z.string().optional(),
});

export type NavLinkInput = z.infer<typeof NavLinkBaseSchema> & {
  children?: NavLinkInput[];
};

export const NavLinkSchema: z.ZodType<NavLinkInput> = NavLinkBaseSchema.extend({
  children: z.lazy(() => z.array(NavLinkSchema).max(24)).optional(),
}).superRefine((link, ctx) => {
  if (link.children?.length) {
    for (const child of link.children) {
      if (child.children?.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Nested dropdown supports only one level of children.",
          path: ["children"],
        });
        return;
      }
    }
  }
});

export const FooterLinkSchema = z.object({
  id: z.string().min(1),
  labelAz: z.string(),
  labelEn: z.string().optional(),
  labelRu: z.string().optional(),
  url: z.string(),
  newTab: z.boolean(),
});

export type FooterLinkInput = z.infer<typeof FooterLinkSchema>;

export const FooterColumnSchema = z.object({
  id: z.string().min(1),
  titleAz: z.string(),
  titleEn: z.string().optional(),
  titleRu: z.string().optional(),
  links: z.array(FooterLinkSchema).max(40),
});

export type FooterColumnInput = z.infer<typeof FooterColumnSchema>;

export const SocialLinkSchema = z.object({
  id: z.string().min(1),
  platform: z.string(),
  icon: z.string(),
  url: z.string().min(1),
});

export const NavbarConfigSchema = z.object({
  id: z.literal("navbar").optional(),
  logoType: z.enum(["text", "image"]).optional(),
  logoText: LocaleTextSchema.nullable().optional(),
  logoImageUrl: z.string().nullable().optional(),
  logoAlt: z.string().nullable().optional(),
  links: z.array(NavLinkSchema).max(40).optional(),
  ctaLabel: LocaleTextSchema.optional(),
  ctaUrl: z.string().nullable().optional(),
  ctaStyle: z.enum(["primary", "secondary", "ghost"]).optional(),
  ctaVisible: z.boolean().optional(),
  announcementActive: z.boolean().optional(),
  announcementText: LocaleTextSchema.optional(),
  announcementUrl: z.string().nullable().optional(),
  announcementColor: z.string().nullable().optional(),
  announcementClosable: z.boolean().optional(),
  isSticky: z.boolean().optional(),
  transparentHero: z.boolean().optional(),
});

export const FooterConfigSchema = z.object({
  id: z.literal("footer").optional(),
  logoType: z.enum(["text", "image"]).optional(),
  logoText: LocaleTextSchema.nullable().optional(),
  logoImageUrl: z.string().nullable().optional(),
  aboutText: LocaleTextSchema.optional(),
  columns: z.array(FooterColumnSchema).max(4).optional(),
  socialLinks: z.array(SocialLinkSchema).max(24).optional(),
  showNewsletter: z.boolean().optional(),
  newsletterTitle: LocaleTextSchema.optional(),
  newsletterPlaceholder: LocaleTextSchema.optional(),
  copyrightText: LocaleTextSchema.optional(),
  bottomLinks: z.array(FooterLinkSchema).max(20).optional(),
  footerStyle: z.enum(["dark", "light", "brand"]).optional(),
});

export const NavbarConfigPatchSchema = NavbarConfigSchema.partial();
export const FooterConfigPatchSchema = FooterConfigSchema.partial();
