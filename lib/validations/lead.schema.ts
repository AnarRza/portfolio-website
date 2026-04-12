/**
 * @file lead.schema.ts
 * @description Zod schemas for CRM leads admin API and public contact submissions.
 *
 * WHY: Single source of truth for server-side validation; prevents invalid enums/filters reaching Prisma.
 * HOW: Composed objects + enums as z.enum; filter query parsed from string query params via coerce helpers.
 * ALTERNATIVES: Colocate tiny schemas per route (rejected: drift between list/export/stats filters).
 *
 * @dependencies zod, @prisma/client SubmissionStatus (values mirrored as strings)
 * @sideEffects none
 */

import { z } from "zod";

export const LEAD_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export const SUBMISSION_STATUSES = [
  "NEW",
  "READ",
  "REPLIED",
  "ARCHIVED",
  "SPAM",
] as const;

export type SubmissionStatusValue = (typeof SUBMISSION_STATUSES)[number];

export const submissionStatusZod = z.enum(SUBMISSION_STATUSES);

export const leadPriorityZod = z.enum(LEAD_PRIORITIES);

export const leadFilterQuerySchema = z.object({
  status: submissionStatusZod.optional(),
  priority: leadPriorityZod.optional(),
  search: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(["createdAt", "updatedAt", "name", "priority"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  from: z.string().max(40).optional(),
  to: z.string().max(40).optional(),
  includeArchived: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

export type LeadFilterQuery = z.infer<typeof leadFilterQuerySchema>;

export const leadPatchBodySchema = z
  .object({
    status: submissionStatusZod.optional(),
    priority: leadPriorityZod.optional(),
    adminNote: z.string().max(20000).optional().nullable(),
  })
  .refine((b) => b.status !== undefined || b.priority !== undefined || b.adminNote !== undefined, {
    message: "At least one field required",
  });

export type LeadPatchBody = z.infer<typeof leadPatchBodySchema>;

export const leadBulkActionSchema = z.object({
  ids: z.array(z.string().min(1).max(64)).min(1).max(100),
  action: z.enum(["archive", "delete", "markRead"]),
});

export type LeadBulkActionBody = z.infer<typeof leadBulkActionSchema>;

export const leadNoteBodySchema = z.object({
  adminNote: z.string().max(20000),
});

export type LeadNoteBody = z.infer<typeof leadNoteBodySchema>;

/** Public + server contact form (JSON or parsed FormData object). */
export const contactFormSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320),
  phone: z.string().max(100).optional().default(""),
  company: z.string().max(200).optional().default(""),
  budget: z.string().max(100).optional().default(""),
  message: z.string().min(1).max(10000),
  contactMethod: z.string().min(1).max(50),
  preferredTime: z.string().max(100).optional().default(""),
  projectTypes: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .transform((v) => {
      if (v === undefined || v === "") return [] as string[];
      return Array.isArray(v) ? v : [v];
    }),
  website: z.string().optional(),
  formStart: z.string().optional(),
  attachment: z.unknown().optional(),
  ip: z.string().optional(),
  userAgent: z.string().optional(),
  timestamp: z.string().optional(),
  /** Optional browser token when `RECAPTCHA_SECRET` is configured */
  recaptchaToken: z.string().max(4000).optional(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
