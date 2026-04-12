/**
 * @file case-study.schema.ts
 * @description Zod schemas for case study admin/public query and write payloads.
 *
 * WHY: Single validation source for API routes and optional client reuse.
 * HOW: `safeParse` on query strings; `parse` on JSON bodies in route handlers.
 * ALTERNATIVES: Prisma-level validation only (rejected: Zod matches repo patterns).
 *
 * @dependencies zod
 * @sideEffects none
 */

import { z } from "zod";

export const caseStudyStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const caseStudyMetricSchema = z.object({
  id: z.string().cuid().optional(),
  labelAz: z.string().min(1).max(200),
  labelEn: z.string().max(200).optional().nullable(),
  labelRu: z.string().max(200).optional().nullable(),
  value: z.string().min(1).max(80),
  suffix: z.string().max(20).optional().nullable(),
  sortOrder: z.number().int().min(0).max(1_000_000).optional(),
});

const slugSegment = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase URL-safe");

const localizedShort = z.object({
  az: z.string().min(1).max(150),
  en: z.string().max(150).optional(),
  ru: z.string().max(150).optional(),
});

const localizedTitle = z.object({
  az: z.string().min(1).max(200),
  en: z.string().max(200).optional(),
  ru: z.string().max(200).optional(),
});

const localizedOptional = z.object({
  az: z.string().max(500).optional(),
  en: z.string().max(500).optional(),
  ru: z.string().max(500).optional(),
});

const htmlChunk = z.string().max(500_000).optional().nullable();

export const caseStudyCreateSchema = z.object({
  slug: slugSegment,
  status: caseStudyStatusSchema.optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  title: localizedTitle,
  summary: localizedShort,
  content: z.object({
    az: z.string().min(1).max(500_000),
    en: htmlChunk,
    ru: htmlChunk,
  }),
  client: localizedOptional.optional(),
  industry: localizedOptional.optional(),
  challenge: z
    .object({
      az: htmlChunk,
      en: htmlChunk,
      ru: htmlChunk,
    })
    .optional(),
  solution: z
    .object({
      az: htmlChunk,
      en: htmlChunk,
      ru: htmlChunk,
    })
    .optional(),
  result: z
    .object({
      az: htmlChunk,
      en: htmlChunk,
      ru: htmlChunk,
    })
    .optional(),
  coverImage: z.string().url().optional().nullable(),
  galleryImages: z.array(z.string().url()).max(40).optional(),
  duration: z.string().max(80).optional().nullable(),
  year: z.number().int().min(1970).max(2100).optional().nullable(),
  projectUrl: z.string().url().max(2000).optional().nullable(),
  services: z.array(z.string().min(1).max(80)).max(40).optional(),
  metaTitle: localizedOptional.optional(),
  metaDesc: localizedOptional.optional(),
  ogImage: z.string().url().optional().nullable(),
  metrics: z.array(caseStudyMetricSchema).max(30).optional(),
});

export const caseStudyUpdateSchema = z
  .object({
    slug: slugSegment.optional(),
    featured: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
    title: localizedTitle.partial().optional(),
    summary: localizedShort.partial().optional(),
    content: z
      .object({
        az: z.string().max(500_000).optional(),
        en: htmlChunk,
        ru: htmlChunk,
      })
      .optional(),
    client: localizedOptional.optional(),
    industry: localizedOptional.optional(),
    challenge: z
      .object({
        az: htmlChunk,
        en: htmlChunk,
        ru: htmlChunk,
      })
      .optional(),
    solution: z
      .object({
        az: htmlChunk,
        en: htmlChunk,
        ru: htmlChunk,
      })
      .optional(),
    result: z
      .object({
        az: htmlChunk,
        en: htmlChunk,
        ru: htmlChunk,
      })
      .optional(),
    coverImage: z.string().url().optional().nullable(),
    galleryImages: z.array(z.string().url()).max(40).optional(),
    duration: z.string().max(80).optional().nullable(),
    year: z.number().int().min(1970).max(2100).optional().nullable(),
    projectUrl: z.string().url().max(2000).optional().nullable(),
    services: z.array(z.string().min(1).max(80)).max(40).optional(),
    metaTitle: localizedOptional.optional(),
    metaDesc: localizedOptional.optional(),
    ogImage: z.string().url().optional().nullable(),
    metrics: z.array(caseStudyMetricSchema).max(30).optional(),
    action: z.enum(["publish", "archive", "toggleFeatured", "draft"]).optional(),
  })
  .strict();

export const caseStudyFilterQuerySchema = z.object({
  status: caseStudyStatusSchema.optional(),
  featured: z.enum(["true", "false"]).optional(),
  service: z.string().max(120).optional(),
  industry: z.string().max(120).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(["createdAt", "updatedAt", "sortOrder", "publishedAt"])
    .default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
});

export const caseStudyReorderSchema = z.object({
  ids: z.array(z.string().cuid()).min(1).max(500),
});

export const slugCheckSchema = z.object({
  title: z.string().min(1).max(300),
  excludeCaseStudyId: z.string().cuid().optional(),
});

export const publicCaseStudyListQuerySchema = z.object({
  locale: z.enum(["az", "en", "ru"]).default("az"),
  service: z.string().max(120).optional(),
  industry: z.string().max(120).optional(),
  category: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(24).default(12),
  cursor: z.string().max(500).optional(),
});

export type CaseStudyCreateInput = z.infer<typeof caseStudyCreateSchema>;
export type CaseStudyUpdateInput = z.infer<typeof caseStudyUpdateSchema>;
export type CaseStudyMetricInput = z.infer<typeof caseStudyMetricSchema>;
