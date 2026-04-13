/**
 * @file blog-settings.schema.ts
 * @description Zod schema for admin blog marketing copy (SiteConfig JSON).
 */

import { z } from "zod";

const localized = z.object({
  az: z.string(),
  en: z.string(),
  ru: z.string(),
});

export const blogSettingsPatchSchema = z
  .object({
    heroOverline: localized,
    heroSubtitle: localized,
    newsletterTitle: localized,
    newsletterSubtitle: localized,
  })
  .strict();

export type BlogSettingsPatchInput = z.infer<typeof blogSettingsPatchSchema>;
