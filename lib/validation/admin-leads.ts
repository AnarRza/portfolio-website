// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Zod boundary for `/api/admin/leads` — reject malformed filters/bulk payloads before DB.
// ⚡ WHY THIS APPROACH: Dedicated module keeps route thin; discriminated unions for single vs bulk PATCH/DELETE.
// 🔄 ALTERNATIVES: OpenAPI + codegen; inline Zod in route (rejected: harder to test/reuse).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { z } from "zod";

export const submissionStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CLOSED",
  "SPAM",
]);

export type AdminSubmissionStatus = z.infer<typeof submissionStatusSchema>;

export const adminLeadsListStatusFilterSchema = z.enum([
  "ALL",
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CLOSED",
  "SPAM",
]);

export const adminLeadsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  status: adminLeadsListStatusFilterSchema.default("ALL"),
  q: z
    .string()
    .max(200)
    .optional()
    .transform((s) => (s && s.trim().length > 0 ? s.trim() : undefined)),
  from: z.string().max(40).optional(),
  to: z.string().max(40).optional(),
  id: z.string().min(1).max(64).optional(),
});

export type AdminLeadsQuery = z.infer<typeof adminLeadsQuerySchema>;

const idSchema = z.string().min(1).max(64);

const patchSingleSchema = z
  .object({
    mode: z.literal("single"),
    id: idSchema,
    status: submissionStatusSchema.optional(),
    read: z.boolean().optional(),
  })
  .refine((v) => v.status !== undefined || v.read !== undefined, {
    message: "Provide status and/or read",
  });

const patchBulkSchema = z
  .object({
    mode: z.literal("bulk"),
    ids: z.array(idSchema).min(1).max(100),
    status: submissionStatusSchema.optional(),
    read: z.boolean().optional(),
  })
  .refine((v) => v.status !== undefined || v.read !== undefined, {
    message: "Provide status and/or read",
  });

/** `union` (not `discriminatedUnion`) because `.refine()` wraps objects as `ZodEffects`. */
export const adminLeadsPatchSchema = z.union([
  patchSingleSchema,
  patchBulkSchema,
]);

export type AdminLeadsPatchBody = z.infer<typeof adminLeadsPatchSchema>;

const deleteSingleSchema = z.object({
  mode: z.literal("single"),
  id: idSchema,
});

const deleteBulkSchema = z.object({
  mode: z.literal("bulk"),
  ids: z.array(idSchema).min(1).max(100),
});

export const adminLeadsDeleteSchema = z.union([
  deleteSingleSchema,
  deleteBulkSchema,
]);

export type AdminLeadsDeleteBody = z.infer<typeof adminLeadsDeleteSchema>;
