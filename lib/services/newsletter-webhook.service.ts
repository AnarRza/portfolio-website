import { revalidatePath } from "next/cache";

import { AuditAction, AUDIT_ACTOR_SYSTEM } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { newsletterRepository } from "@/lib/repositories/newsletter.repository";
import { revalidateNewsletterAdmin } from "./newsletter-shared";

function readTag(tags: unknown, key: string): string | undefined {
  if (Array.isArray(tags)) {
    const found = tags.find((t) => t?.name === key && typeof t?.value === "string");
    return found?.value;
  }
  if (tags && typeof tags === "object") {
    const val = (tags as Record<string, unknown>)[key];
    return typeof val === "string" ? val : undefined;
  }
  return undefined;
}

function firstEmail(data: Record<string, unknown>): string | undefined {
  const to = Array.isArray(data.to) ? data.to[0] : data.to;
  return typeof to === "string" ? to.toLowerCase() : undefined;
}

export async function processWebhookEvent(payload: {
  type: string;
  data?: Record<string, unknown>;
}): Promise<void> {
  const type = payload.type;
  const data = payload.data ?? {};
  const campaignId = readTag(data.tags, "campaign_id");

  if (!campaignId) return;

  if (type === "email.opened" && campaignId) {
    await newsletterRepository.incrementCampaignStat(campaignId, "openCount", 1);
    revalidateNewsletterAdmin();
    return;
  }
  if (type === "email.clicked" && campaignId) {
    await newsletterRepository.incrementCampaignStat(campaignId, "clickCount", 1);
    revalidateNewsletterAdmin();
    return;
  }
  
  const emailAddr = firstEmail(data);
  if (!emailAddr) return;

  if (type === "email.bounced" || type === "email.hard_bounced") {
    const sub = await newsletterRepository.findSubscriberByEmail(emailAddr);
    if (sub) {
      await newsletterRepository.updateSubscriber(sub.id, { status: "BOUNCED" });
      logAction(
        AUDIT_ACTOR_SYSTEM,
        AuditAction.NEWSLETTER_WEBHOOK,
        sub.id,
        sub,
        { status: "BOUNCED" },
      );
    }
    revalidateNewsletterAdmin();
    return;
  }
  if (type === "email.complained") {
    const sub = await newsletterRepository.findSubscriberByEmail(emailAddr);
    if (sub) {
      await newsletterRepository.updateSubscriber(sub.id, {
        status: "UNSUBSCRIBED",
        unsubscribedAt: new Date(),
      });
      logAction(
        AUDIT_ACTOR_SYSTEM,
        AuditAction.NEWSLETTER_WEBHOOK,
        sub.id,
        sub,
        { status: "UNSUBSCRIBED" },
      );
    }
    revalidateNewsletterAdmin();
  }
}

export const webhookService = {
  processWebhookEvent,
};
