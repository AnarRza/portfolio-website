import type { NewsletterSubscriber, SubscriberStatus } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { sendEmail } from "@/lib/email";
import { renderConfirmEmail } from "@/lib/email/templates/newsletter-confirm";
import { renderUnsubscribedEmail } from "@/lib/email/templates/newsletter-unsubscribed";
import { renderWelcomeEmail } from "@/lib/email/templates/newsletter-welcome";
import { newsletterRepository } from "@/lib/repositories/newsletter.repository";
import { webhookService } from "@/lib/services/webhook.service";
import {
  confirmExpiresMs,
  newToken,
  revalidateNewsletterAdmin,
  siteBaseUrl,
} from "./newsletter-shared";

export type SubscriberAdminRow = {
  id: string;
  email: string;
  status: SubscriberStatus;
  source: string | null;
  createdAt: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
};

function toSubscriberRow(r: NewsletterSubscriber): SubscriberAdminRow {
  return {
    id: r.id,
    email: r.email,
    status: r.status,
    source: r.source,
    createdAt: r.createdAt.toISOString(),
    confirmedAt: r.confirmedAt?.toISOString() ?? null,
    unsubscribedAt: r.unsubscribedAt?.toISOString() ?? null,
  };
}

export type SubscriberListResult =
  | { ok: true; data: SubscriberAdminRow[]; total: number; page: number }
  | { ok: false; error: string };

export async function getSubscribers(raw: Record<string, unknown>): Promise<SubscriberListResult> {
  const { SubscriberFilterSchema } = await import("@/lib/validations/newsletter.schema");
  const parsed = SubscriberFilterSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const { page, limit, status: stRaw, search, from, to } = parsed.data;
  const st = stRaw as string | undefined;
  const filter = {
    status: st && st.length > 0 ? (st as SubscriberStatus) : undefined,
    search,
    createdFrom: from ? new Date(from) : undefined,
    createdTo: to ? new Date(to) : undefined,
  };
  const skip = (page - 1) * limit;
  const [rows, total] = await Promise.all([
    newsletterRepository.findSubscribers(filter, { skip, take: limit }),
    newsletterRepository.countSubscribers(filter),
  ]);
  return { ok: true, data: rows.map(toSubscriberRow), total, page };
}

export async function getSubscriberStats() {
  return newsletterRepository.countByStatus();
}

export async function subscribePublic(input: {
  email: string;
  source?: string;
  locale: "az" | "en" | "ru";
  ip?: string;
}): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  const email = input.email.trim().toLowerCase();
  const existing = await newsletterRepository.findSubscriberByEmail(email);
  const now = new Date();
  const token = newToken();
  const base = siteBaseUrl();
  const confirmUrl = `${base}/api/newsletter/confirm/${token}?nextLocale=${encodeURIComponent(
    input.locale,
  )}`;

  if (existing?.status === "ACTIVE") {
    return { ok: true };
  }

  if (existing) {
    if (existing.status === "BOUNCED") {
      return { ok: false, status: 400, message: "Email cannot be subscribed" };
    }
    await newsletterRepository.updateSubscriber(existing.id, {
      status: "PENDING",
      confirmToken: token,
      confirmTokenAt: now,
      confirmedAt: null,
      unsubscribedAt: null,
      source: input.source ?? existing.source,
      ipAddress: input.ip ?? existing.ipAddress,
    });
  } else {
    await newsletterRepository.createSubscriber({
      email,
      status: "PENDING",
      confirmToken: token,
      confirmTokenAt: now,
      source: input.source,
      ipAddress: input.ip,
    });
  }

  const hours = Math.round(confirmExpiresMs() / (60 * 60 * 1000));
  const html = renderConfirmEmail({ confirmUrl, expiresHours: hours });
  const sent = await sendEmail({
    to: email,
    subject: "Abunəliyinizi təsdiqləyin",
    html,
  });
  if (!sent) {
    return { ok: false, status: 503, message: "Email could not be sent" };
  }
  return { ok: true };
}

export async function confirmSubscription(
  token: string,
): Promise<{ ok: true } | { ok: false }> {
  const row = await newsletterRepository.findSubscriberByToken(token);
  if (!row?.confirmTokenAt || row.status !== "PENDING") {
    return { ok: false };
  }
  const age = Date.now() - row.confirmTokenAt.getTime();
  if (age > confirmExpiresMs()) {
    return { ok: false };
  }
  await newsletterRepository.updateSubscriber(row.id, {
    status: "ACTIVE",
    confirmedAt: new Date(),
    confirmToken: null,
    confirmTokenAt: null,
  });
  const base = siteBaseUrl();
  const unsubUrl = `${base}/api/newsletter/unsubscribe/${row.unsubToken}`;
  const welcomeHtml = renderWelcomeEmail({ unsubscribeUrl: unsubUrl });
  void sendEmail({
    to: row.email,
    subject: "Xoş gəldiniz!",
    html: welcomeHtml,
  }).catch(() => {});
  void webhookService.sendWebhook("newsletter.new", { email: row.email });
  return { ok: true };
}

export async function unsubscribeByToken(
  token: string,
): Promise<{ ok: true } | { ok: false }> {
  const row = await newsletterRepository.findSubscriberByUnsubToken(token);
  if (!row) return { ok: false };
  if (row.status === "ACTIVE" || row.status === "PENDING") {
    await newsletterRepository.updateSubscriber(row.id, {
      status: "UNSUBSCRIBED",
      unsubscribedAt: new Date(),
    });
  }
  const html = renderUnsubscribedEmail({});
  void sendEmail({ to: row.email, subject: "Abunəlik yeniləndi", html }).catch(() => {});
  return { ok: true };
}

export async function deleteSubscriber(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const row = await newsletterRepository.findSubscriberById(id);
  if (!row) return false;
  await newsletterRepository.deleteSubscriber(id);
  logAction(adminId, AuditAction.NEWSLETTER_SUBSCRIBER_DELETE, id, row, null, ip);
  revalidateNewsletterAdmin();
  return true;
}

export async function bulkSubscriberAction(
  ids: string[],
  action: "unsubscribe" | "delete",
  adminId: string,
  ip?: string,
): Promise<{ affected: number }> {
  let affected = 0;
  if (action === "unsubscribe") {
    affected = await newsletterRepository.bulkUpdateStatus(ids, "UNSUBSCRIBED");
    logAction(
      adminId,
      AuditAction.NEWSLETTER_SUBSCRIBER_BULK,
      "unsubscribe",
      { ids },
      { ids, action, affected },
      ip,
    );
  } else {
    affected = await newsletterRepository.bulkDelete(ids);
    logAction(
      adminId,
      AuditAction.NEWSLETTER_SUBSCRIBER_BULK,
      "delete",
      { ids },
      { ids, affected },
      ip,
    );
  }
  revalidateNewsletterAdmin();
  return { affected };
}

export async function patchSubscriberStatus(
  id: string,
  status: SubscriberStatus,
  adminId: string,
  ip?: string,
): Promise<SubscriberAdminRow | null> {
  const row = await newsletterRepository.findSubscriberById(id);
  if (!row) return null;
  const updated = await newsletterRepository.updateSubscriber(id, { status });
  logAction(adminId, AuditAction.NEWSLETTER_SUBSCRIBER_UPDATE, id, row, updated, ip);
  revalidateNewsletterAdmin();
  return toSubscriberRow(updated);
}

export const subscriberService = {
  getSubscribers,
  getSubscriberStats,
  subscribePublic,
  confirmSubscription,
  unsubscribeByToken,
  deleteSubscriber,
  bulkSubscriberAction,
  patchSubscriberStatus,
};
