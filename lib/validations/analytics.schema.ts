import { z } from "zod";

export const analyticsTrackBodySchema = z.object({
  path: z.string().min(1).max(2048),
  locale: z.enum(["az", "en", "ru"]),
  referrer: z.string().max(2048).optional().nullable(),
  sessionId: z.string().max(128).optional().nullable(),
});

export const adminAnalyticsRangeQuerySchema = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
});
