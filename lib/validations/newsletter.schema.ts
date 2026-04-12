/**
 * @file newsletter.schema.ts
 * @description Zod schemas for newsletter subscribers, campaigns, CSV import, and Resend webhook payloads.
 *
 * WHY: Shared validation for admin APIs, public subscribe, and webhook boundary parsing.
 * HOW: `safeParse` in routes; services receive already-validated shapes where applicable.
 * ALTERNATIVES: JSON Schema (rejected: Zod already standard in repo).
 *
 * @dependencies zod
 * @sideEffects none
 */

import { z } from "zod";

const localeEnum = z.enum(["az", "en", "ru"]);

export const PublicSubscribeSchema = z
  .object({
    email: z.string().trim().email(),
    /** Honeypot — must be empty (bots often fill hidden fields). */
    website: z.string().optional(),
    source: z.string().max(64).optional(),
    locale: localeEnum.optional().default("az"),
  })
  .strict()
  .refine((d) => !d.website?.trim(), {
    message: "Honeypot triggered",
    path: ["website"],
  });

export type PublicSubscribeInput = z.infer<typeof PublicSubscribeSchema>;

export const SubscriberFilterSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "UNSUBSCRIBED", "BOUNCED", ""]).optional(),
  search: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type SubscriberFilterInput = z.infer<typeof SubscriberFilterSchema>;

export const SubscriberBulkSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(500),
  action: z.enum(["unsubscribe", "delete"]),
});

export const SubscriberPatchSchema = z.object({
  status: z.enum(["PENDING", "ACTIVE", "UNSUBSCRIBED", "BOUNCED"]),
});

export const CampaignCreateSchema = z
  .object({
    subjectAz: z.string().min(1).max(500),
    subjectEn: z.string().max(500).optional().nullable(),
    subjectRu: z.string().max(500).optional().nullable(),
    previewAz: z.string().max(500).optional().nullable(),
    previewEn: z.string().max(500).optional().nullable(),
    previewRu: z.string().max(500).optional().nullable(),
    contentAz: z.string().min(1),
    contentEn: z.string().optional().nullable(),
    contentRu: z.string().optional().nullable(),
    targetLocale: z.enum(["az", "en", "ru"]).nullable().optional(),
    scheduledAt: z.string().datetime().optional().nullable(),
    status: z.enum(["DRAFT", "SCHEDULED"]).optional(),
  })
  .strict();

export const CampaignUpdateSchema = z
  .object({
    subjectAz: z.string().min(1).max(500).optional(),
    subjectEn: z.string().max(500).optional().nullable(),
    subjectRu: z.string().max(500).optional().nullable(),
    previewAz: z.string().max(500).optional().nullable(),
    previewEn: z.string().max(500).optional().nullable(),
    previewRu: z.string().max(500).optional().nullable(),
    contentAz: z.string().min(1).optional(),
    contentEn: z.string().optional().nullable(),
    contentRu: z.string().optional().nullable(),
    targetLocale: z.enum(["az", "en", "ru"]).nullable().optional(),
    scheduledAt: z.string().datetime().optional().nullable(),
    status: z.enum(["DRAFT", "SCHEDULED"]).optional(),
  })
  .strict();

export const CampaignFilterSchema = z.object({
  status: z.enum(["DRAFT", "SCHEDULED", "SENDING", "SENT", "FAILED", ""]).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const CampaignSendSchema = z.object({}).strict().optional();

export const CampaignTestSchema = z.object({
  email: z.string().email().optional(),
});

export const CampaignScheduleSchema = z.object({
  scheduledAt: z.string().datetime(),
});

export const ImportCsvSchema = z.object({
  csvText: z.string().min(1).max(5_000_000),
});

/** Resend webhook payload (post-Svix verify) — tolerant for forward compatibility. */
export const WebhookEventSchema = z.object({
  type: z.string(),
  data: z.record(z.string(), z.unknown()).optional(),
  created_at: z.string().optional(),
});

export type WebhookEventInput = z.infer<typeof WebhookEventSchema>;
