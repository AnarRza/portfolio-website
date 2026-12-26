import type { Prisma, WebhookConfig } from "@prisma/client";

import { createOrGetExisting, prisma } from "@/lib/db/prisma";

const SINGLETON_ID = "webhooks";

const DEFAULT_EVENTS = [
  "contact.new",
  "testimonial.new",
  "newsletter.new",
  "case_study.published",
  "blog.published",
] as const;

async function get(): Promise<WebhookConfig | null> {
  return prisma.webhookConfig.findUnique({ where: { id: SINGLETON_ID } });
}

async function ensureRow(): Promise<WebhookConfig> {
  const existing = await get();
  if (existing) return existing;
  return createOrGetExisting(
    () =>
      prisma.webhookConfig.create({
        data: {
          id: SINGLETON_ID,
          events: [...DEFAULT_EVENTS],
        },
      }),
    () => prisma.webhookConfig.findUniqueOrThrow({ where: { id: SINGLETON_ID } }),
  );
}

async function update(data: Prisma.WebhookConfigUpdateInput): Promise<WebhookConfig> {
  await ensureRow();
  return prisma.webhookConfig.update({
    where: { id: SINGLETON_ID },
    data,
  });
}

export const webhookConfigRepository = {
  get,
  ensureRow,
  update,
};
