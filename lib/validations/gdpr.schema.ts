

import { z } from "zod";

export const bannerPositionSchema = z.enum(["bottom", "bottom-left", "bottom-right"]);

const optionalHtml = z
  .string()
  .max(600_000)
  .optional()
  .nullable();

const optionalLabel = z.string().max(500).optional().nullable();

export const GdprConfigPatchSchema = z
  .object({
    bannerActive: z.boolean().optional(),
    bannerPosition: bannerPositionSchema.optional(),
    titleAz: z.string().min(1).max(500).optional(),
    titleEn: optionalLabel,
    titleRu: optionalLabel,
    descriptionAz: z.string().min(1).max(20_000).optional(),
    descriptionEn: z.string().max(20_000).optional().nullable(),
    descriptionRu: z.string().max(20_000).optional().nullable(),
    necessaryLabelAz: z.string().min(1).max(200).optional(),
    necessaryLabelEn: optionalLabel,
    necessaryLabelRu: optionalLabel,
    necessaryDescAz: z.string().min(1).max(20_000).optional(),
    necessaryDescEn: z.string().max(20_000).optional().nullable(),
    necessaryDescRu: z.string().max(20_000).optional().nullable(),
    analyticsLabelAz: z.string().min(1).max(200).optional(),
    analyticsLabelEn: optionalLabel,
    analyticsLabelRu: optionalLabel,
    analyticsDescAz: z.string().min(1).max(20_000).optional(),
    analyticsDescEn: z.string().max(20_000).optional().nullable(),
    analyticsDescRu: z.string().max(20_000).optional().nullable(),
    marketingLabelAz: z.string().min(1).max(200).optional(),
    marketingLabelEn: optionalLabel,
    marketingLabelRu: optionalLabel,
    marketingDescAz: z.string().min(1).max(20_000).optional(),
    marketingDescEn: z.string().max(20_000).optional().nullable(),
    marketingDescRu: z.string().max(20_000).optional().nullable(),
    cookiePolicyAz: optionalHtml,
    cookiePolicyEn: optionalHtml,
    cookiePolicyRu: optionalHtml,
    privacyPolicyAz: optionalHtml,
    privacyPolicyEn: optionalHtml,
    privacyPolicyRu: optionalHtml,
  })
  .strict();

export type GdprConfigPatchInput = z.infer<typeof GdprConfigPatchSchema>;

export const ConsentPostBodySchema = z
  .object({
    necessary: z.literal(true),
    analytics: z.boolean(),
    marketing: z.boolean(),
    locale: z.enum(["az", "en", "ru"]).optional(),
    userAgent: z.string().max(2048).optional().nullable(),
  })
  .strict();

export type ConsentPostBody = z.infer<typeof ConsentPostBodySchema>;

export const ConsentLogFilterSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  analytics: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === "true" ? true : v === "false" ? false : undefined)),
  marketing: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === "true" ? true : v === "false" ? false : undefined)),
});

export type ConsentLogFilterInput = z.infer<typeof ConsentLogFilterSchema>;
