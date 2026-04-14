import { z } from "zod";

const eventEnum = z.enum([
  "contact.new",
  "testimonial.new",
  "newsletter.new",
  "case_study.published",
  "blog.published",
]);

export const webhookPatchSchema = z.object({
  telegram: z
    .object({
      enabled: z.boolean(),
      chatId: z.string().max(128).optional(),
      botToken: z.string().max(256).optional(),
    })
    .optional(),
  slack: z
    .object({
      enabled: z.boolean(),
      webhookUrl: z.string().url().max(2048).optional(),
    })
    .optional(),
  discord: z
    .object({
      enabled: z.boolean(),
      webhookUrl: z.string().url().max(2048).optional(),
    })
    .optional(),
  events: z.array(eventEnum).optional(),
});

export const webhookTestBodySchema = z.object({
  platform: z.enum(["telegram", "slack", "discord"]),
  event: eventEnum.optional(),
});
