/**
 * @file testimonial.schema.ts
 * @description Zod schemas for testimonial admin CRUD, filters, reorder, and public submission.
 *
 * WHY: Single validation surface for route handlers and optional client reuse.
 * HOW: Strict enums for status; localized admin payloads; public body maps to `nameAz`/`textAz` columns.
 * ALTERNATIVES: OpenAPI codegen (rejected: Zod already standard in repo).
 *
 * @dependencies zod
 * @sideEffects none
 */

import { z } from "zod";

export const testimonialStatusZod = z.enum(["PENDING", "APPROVED", "REJECTED"]);
export type TestimonialStatusValue = z.infer<typeof testimonialStatusZod>;

const ratingZod = z.coerce.number().int().min(1).max(5);

const localizedCore = {
  nameAz: z.string().min(1).max(200),
  nameEn: z.string().max(200).optional().nullable(),
  nameRu: z.string().max(200).optional().nullable(),
  companyAz: z.string().max(200).optional().nullable(),
  companyEn: z.string().max(200).optional().nullable(),
  companyRu: z.string().max(200).optional().nullable(),
  positionAz: z.string().max(200).optional().nullable(),
  positionEn: z.string().max(200).optional().nullable(),
  positionRu: z.string().max(200).optional().nullable(),
  textAz: z.string().min(1).max(10000),
  textEn: z.string().max(10000).optional().nullable(),
  textRu: z.string().max(10000).optional().nullable(),
};

/** Create: empty string → null for optional media URLs. */
const optionalUrlCreate = z
  .union([z.string().url().max(2000), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

/** Update: omit field = unchanged; "" clears stored URL. */
const optionalUrlUpdate = z
  .union([z.string().url().max(2000), z.literal(""), z.null()])
  .optional();

export const testimonialCreateSchema = z.object({
  ...localizedCore,
  email: z.string().email().max(320).optional().nullable(),
  rating: ratingZod.default(5),
  featured: z.boolean().optional().default(false),
  status: testimonialStatusZod.optional().default("APPROVED"),
  avatarUrl: optionalUrlCreate,
  logoUrl: optionalUrlCreate,
});

export type TestimonialCreateInput = z.infer<typeof testimonialCreateSchema>;

export const testimonialUpdateSchema = z
  .object({
    nameAz: z.string().min(1).max(200).optional(),
    nameEn: z.string().max(200).optional().nullable(),
    nameRu: z.string().max(200).optional().nullable(),
    companyAz: z.string().max(200).optional().nullable(),
    companyEn: z.string().max(200).optional().nullable(),
    companyRu: z.string().max(200).optional().nullable(),
    positionAz: z.string().max(200).optional().nullable(),
    positionEn: z.string().max(200).optional().nullable(),
    positionRu: z.string().max(200).optional().nullable(),
    textAz: z.string().min(1).max(10000).optional(),
    textEn: z.string().max(10000).optional().nullable(),
    textRu: z.string().max(10000).optional().nullable(),
    email: z.string().email().max(320).optional().nullable(),
    rating: ratingZod.optional(),
    featured: z.boolean().optional(),
    avatarUrl: optionalUrlUpdate,
    logoUrl: optionalUrlUpdate,
  })
  .superRefine((data, ctx) => {
    const defined = Object.values(data).some((v) => v !== undefined);
    if (!defined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one field required",
      });
    }
  });

export const testimonialPatchActionSchema = z.object({
  action: z.enum(["approve", "reject", "toggleFeatured"]),
});

export const testimonialFilterQuerySchema = z.object({
  status: testimonialStatusZod.optional(),
  featured: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === "true" ? true : v === "false" ? false : undefined)),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(["createdAt", "rating", "sortOrder", "status"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
});

export type TestimonialFilterQuery = z.infer<typeof testimonialFilterQuerySchema>;

export const testimonialReorderSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(200),
});

export const publicTestimonialSubmitSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320),
  company: z.string().max(200).optional().default(""),
  position: z.string().max(200).optional().default(""),
  rating: ratingZod,
  text: z.string().min(1).max(10000),
  website: z.string().optional(),
  recaptchaToken: z.string().max(4000).optional(),
});

export type PublicTestimonialSubmitInput = z.infer<
  typeof publicTestimonialSubmitSchema
>;

export const testimonialDisplayModeSchema = z.object({
  displayMode: z.enum(["grid", "carousel"]),
});
