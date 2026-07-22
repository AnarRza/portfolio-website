import { z } from "zod";

export const analyticsTrackBodySchema = z.object({
  path: z.string().min(1).max(2048),
  locale: z.enum(["az", "en", "ru"]),
  referrer: z.string().max(2048).optional().nullable(),
  sessionId: z.string().max(128).optional().nullable(),
  utmSource: z.string().max(128).optional().nullable(),
  utmMedium: z.string().max(128).optional().nullable(),
  utmCampaign: z.string().max(128).optional().nullable(),
});

export const analyticsTrackEventSchema = z.object({
  category: z.string().min(1).max(128),
  action: z.string().min(1).max(128),
  label: z.string().max(512).optional().nullable(),
  value: z.number().int().optional().nullable(),
  path: z.string().min(1).max(2048),
  sessionId: z.string().max(128).optional().nullable(),
});

export const adminAnalyticsRangeQuerySchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
});
