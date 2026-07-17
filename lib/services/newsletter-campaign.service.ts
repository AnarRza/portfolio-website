import type { CampaignStatus, NewsletterCampaign } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { sendEmail, sendEmailBatch, RESEND_BATCH_MAX } from "@/lib/email";
import { renderCampaignEmail } from "@/lib/email/templates/newsletter-campaign";
import { newsletterRepository } from "@/lib/repositories/newsletter.repository";
import {
  NewsletterValidationError,
  revalidateNewsletterAdmin,
  siteBaseUrl,
} from "./newsletter-shared";

function notifyTestEmailTarget(bodyEmail?: string): string | null {
  const fromBody = bodyEmail?.trim();
  if (fromBody) return fromBody;
  return (
    process.env.NEWSLETTER_TEST_EMAIL ??
    process.env.TESTIMONIAL_NOTIFY_EMAIL ??
    process.env.CONTACT_NOTIFY_EMAIL ??
    null
  );
}

function pickLocalized(
  campaign: NewsletterCampaign,
): { subject: string; preview?: string; html: string } {
  const loc = campaign.targetLocale;
  if (loc === "en") {
    return {
      subject: campaign.subjectEn ?? campaign.subjectAz,
      preview: campaign.previewEn ?? campaign.previewAz ?? undefined,
      html: campaign.contentEn ?? campaign.contentAz,
    };
  }
  if (loc === "ru") {
    return {
      subject: campaign.subjectRu ?? campaign.subjectAz,
      preview: campaign.previewRu ?? campaign.previewAz ?? undefined,
      html: campaign.contentRu ?? campaign.contentAz,
    };
  }
  return {
    subject: campaign.subjectAz,
    preview: campaign.previewAz ?? undefined,
    html: campaign.contentAz,
  };
}

export type CampaignAdminRow = {
  id: string;
  status: CampaignStatus;
  subjectAz: string;
  scheduledAt: string | null;
  sentAt: string | null;
  sentCount: number;
  openCount: number;
  clickCount: number;
  targetLocale: string | null;
  createdAt: string;
  updatedAt: string;
  activeRecipients: number;
};

function toCampaignRow(c: NewsletterCampaign, activeRecipients: number): CampaignAdminRow {
  return {
    id: c.id,
    status: c.status,
    subjectAz: c.subjectAz,
    scheduledAt: c.scheduledAt?.toISOString() ?? null,
    sentAt: c.sentAt?.toISOString() ?? null,
    sentCount: c.sentCount,
    openCount: c.openCount,
    clickCount: c.clickCount,
    targetLocale: c.targetLocale,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    activeRecipients,
  };
}

export type CampaignListResult =
  | { ok: true; data: CampaignAdminRow[]; total: number; page: number }
  | { ok: false; error: string };

export async function getCampaigns(raw: Record<string, unknown>): Promise<CampaignListResult> {
  const { CampaignFilterSchema } = await import("@/lib/validations/newsletter.schema");
  const parsed = CampaignFilterSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid query" };
  const { page, limit, status: cRaw } = parsed.data;
  const cs = cRaw as string | undefined;
  const filter = {
    status: cs && cs.length > 0 ? (cs as CampaignStatus) : undefined,
  };
  const skip = (page - 1) * limit;
  const [rows, total, activeRecipients] = await Promise.all([
    newsletterRepository.findCampaigns(filter, { skip, take: limit }),
    newsletterRepository.countCampaigns(filter),
    newsletterRepository.countActiveSubscribers(),
  ]);
  return {
    ok: true,
    data: rows.map((c) => toCampaignRow(c, activeRecipients)),
    total,
    page,
  };
}

export async function getCampaignById(id: string): Promise<CampaignAdminRow | null> {
  const c = await newsletterRepository.findCampaignById(id);
  if (!c) return null;
  const activeRecipients = await newsletterRepository.countActiveSubscribers();
  return toCampaignRow(c, activeRecipients);
}

export async function getCampaignEntity(id: string): Promise<NewsletterCampaign | null> {
  return newsletterRepository.findCampaignById(id);
}

export async function getCampaignForEdit(
  id: string,
): Promise<{ campaign: NewsletterCampaign; activeRecipients: number } | null> {
  const campaign = await newsletterRepository.findCampaignById(id);
  if (!campaign) return null;
  const activeRecipients = await newsletterRepository.countActiveSubscribers();
  return { campaign, activeRecipients };
}

export async function createCampaignFromAdmin(
  body: unknown,
  adminId: string,
  ip?: string,
): Promise<NewsletterCampaign> {
  const { CampaignCreateSchema } = await import("@/lib/validations/newsletter.schema");
  const parsed = CampaignCreateSchema.safeParse(body);
  if (!parsed.success) throw new NewsletterValidationError(parsed.error);

  const d = parsed.data;
  let status: CampaignStatus = d.status === "SCHEDULED" ? "SCHEDULED" : "DRAFT";
  let scheduledAt: Date | null = null;
  if (d.scheduledAt) {
    scheduledAt = new Date(d.scheduledAt);
    status = "SCHEDULED";
  }
  const row = await newsletterRepository.createCampaign({
    subjectAz: d.subjectAz,
    subjectEn: d.subjectEn ?? undefined,
    subjectRu: d.subjectRu ?? undefined,
    previewAz: d.previewAz ?? undefined,
    previewEn: d.previewEn ?? undefined,
    previewRu: d.previewRu ?? undefined,
    contentAz: d.contentAz,
    contentEn: d.contentEn ?? undefined,
    contentRu: d.contentRu ?? undefined,
    targetLocale: d.targetLocale ?? undefined,
    scheduledAt,
    status,
  });
  logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_CREATE, row.id, null, row, ip);
  revalidateNewsletterAdmin();
  return row;
}

export async function updateCampaignFromAdmin(
  id: string,
  body: unknown,
  adminId: string,
  ip?: string,
): Promise<NewsletterCampaign | null> {
  const cur = await newsletterRepository.findCampaignById(id);
  if (!cur) return null;
  if (cur.status === "SENT") {
    throw new Error("SENT_LOCKED");
  }
  const { CampaignUpdateSchema } = await import("@/lib/validations/newsletter.schema");
  const parsed = CampaignUpdateSchema.safeParse(body);
  if (!parsed.success) throw new NewsletterValidationError(parsed.error);
  const d = parsed.data;
  const patch: Record<string, unknown> = {};
  if (d.subjectAz !== undefined) patch.subjectAz = d.subjectAz;
  if (d.subjectEn !== undefined) patch.subjectEn = d.subjectEn;
  if (d.subjectRu !== undefined) patch.subjectRu = d.subjectRu;
  if (d.previewAz !== undefined) patch.previewAz = d.previewAz;
  if (d.previewEn !== undefined) patch.previewEn = d.previewEn;
  if (d.previewRu !== undefined) patch.previewRu = d.previewRu;
  if (d.contentAz !== undefined) patch.contentAz = d.contentAz;
  if (d.contentEn !== undefined) patch.contentEn = d.contentEn;
  if (d.contentRu !== undefined) patch.contentRu = d.contentRu;
  if (d.targetLocale !== undefined) patch.targetLocale = d.targetLocale;
  if (d.status !== undefined) patch.status = d.status;
  if (d.scheduledAt !== undefined) {
    patch.scheduledAt = d.scheduledAt ? new Date(d.scheduledAt) : null;
    if (d.scheduledAt) patch.status = "SCHEDULED";
    else if (cur.status === "SCHEDULED") patch.status = "DRAFT";
  }
  const updated = await newsletterRepository.updateCampaign(id, patch as never);
  logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_UPDATE, id, cur, updated, ip);
  revalidateNewsletterAdmin();
  return updated;
}

export async function sendTestCampaignEmail(
  id: string,
  adminId: string,
  body: unknown,
  ip?: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const c = await newsletterRepository.findCampaignById(id);
  if (!c) return { ok: false, message: "Not found" };
  const { CampaignTestSchema } = await import("@/lib/validations/newsletter.schema");
  const parsed = CampaignTestSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return { ok: false, message: "Invalid body" };
  }
  const to = notifyTestEmailTarget(parsed.data.email);
  if (!to) {
    return {
      ok: false,
      message: "Set email in body or NEWSLETTER_TEST_EMAIL / CONTACT_NOTIFY_EMAIL",
    };
  }
  const loc = pickLocalized(c);
  const base = siteBaseUrl();
  const html = renderCampaignEmail({
    bodyHtml: loc.html,
    previewText: loc.preview,
    unsubscribeUrl: `${base}/newsletter/unsubscribed`,
    viewInBrowserUrl: `${base}`,
  });
  const ok = await sendEmail({ to, subject: `[Test] ${loc.subject}`, html });
  logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_TEST, id, null, { to }, ip);
  if (!ok) return { ok: false, message: "Resend send failed" };
  return { ok: true };
}

export type SendBatchResult =
  | {
      ok: true;
      sentCount: number;
      total: number;
      done: boolean;
    }
  | { ok: false; message: string };

export async function processCampaignSendBatch(
  id: string,
  adminId: string,
  ip?: string,
): Promise<SendBatchResult> {
  const c = await newsletterRepository.findCampaignById(id);
  if (!c) return { ok: false, message: "Not found" };
  if (c.status === "SENT") {
    const total = await newsletterRepository.countActiveSubscribers();
    return { ok: true, sentCount: c.sentCount, total, done: true };
  }
  if (c.status === "FAILED") {
    return { ok: false, message: "Campaign is in FAILED state" };
  }
  if (c.status === "DRAFT" || c.status === "SCHEDULED") {
    if (c.status === "SCHEDULED" && c.scheduledAt && c.scheduledAt.getTime() > Date.now()) {
      return { ok: false, message: "Scheduled in the future" };
    }
    await newsletterRepository.updateCampaign(id, {
      status: "SENDING",
      sentCount: 0,
      sentAt: null,
    });
  } else if (c.status !== "SENDING") {
    return { ok: false, message: "Invalid status for send" };
  }

  const fresh = await newsletterRepository.findCampaignById(id);
  if (!fresh) return { ok: false, message: "Not found" };

  const totalActive = await newsletterRepository.countActiveSubscribers();
  if (totalActive === 0) {
    await newsletterRepository.updateCampaign(id, { status: "FAILED" });
    return { ok: false, message: "No active subscribers" };
  }

  const batch = await newsletterRepository.getActiveEmailsOrdered(
    fresh.sentCount,
    RESEND_BATCH_MAX,
  );
  if (batch.length === 0) {
    await newsletterRepository.updateCampaign(id, {
      status: "SENT",
      sentAt: new Date(),
    });
    logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_SEND, id, fresh, { done: true }, ip);
    revalidateNewsletterAdmin();
    return { ok: true, sentCount: fresh.sentCount, total: totalActive, done: true };
  }

  const base = siteBaseUrl();
  const loc = pickLocalized(fresh);
  const payloads = batch.map((row) => {
    const unsubUrl = `${base}/api/newsletter/unsubscribe/${row.unsubToken}`;
    const html = renderCampaignEmail({
      bodyHtml: loc.html,
      previewText: loc.preview,
      unsubscribeUrl: unsubUrl,
      viewInBrowserUrl: `${base}`,
    });
    return {
      to: row.email,
      subject: loc.subject,
      html,
      tags: [
        { name: "campaign_id", value: fresh.id },
        { name: "subscriber_id", value: row.id },
      ],
    };
  });

  const res = await sendEmailBatch(payloads);
  if (!res.ok) {
    await newsletterRepository.updateCampaign(id, { status: "FAILED" });
    return { ok: false, message: "Batch send failed" };
  }

  const newSent = fresh.sentCount + batch.length;
  await newsletterRepository.updateCampaign(id, { sentCount: newSent });
  const done = newSent >= totalActive;
  if (done) {
    await newsletterRepository.updateCampaign(id, {
      status: "SENT",
      sentAt: new Date(),
    });
  }
  logAction(
    adminId,
    AuditAction.NEWSLETTER_CAMPAIGN_SEND,
    id,
    { sentCount: fresh.sentCount },
    { sentCount: newSent, done },
    ip,
  );
  revalidateNewsletterAdmin();
  
  return { ok: true, sentCount: newSent, total: totalActive, done };
}

export async function scheduleCampaign(
  id: string,
  scheduledAtIso: string,
  adminId: string,
  ip?: string,
): Promise<NewsletterCampaign | null> {
  const cur = await newsletterRepository.findCampaignById(id);
  if (!cur) return null;
  if (cur.status === "SENT" || cur.status === "SENDING") return null;
  const when = new Date(scheduledAtIso);
  if (when.getTime() <= Date.now()) return null;
  const updated = await newsletterRepository.updateCampaign(id, {
    status: "SCHEDULED",
    scheduledAt: when,
  });
  logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_SCHEDULE, id, cur, updated, ip);
  revalidateNewsletterAdmin();
  return updated;
}

export async function cancelSchedule(
  id: string,
  adminId: string,
  ip?: string,
): Promise<NewsletterCampaign | null> {
  const cur = await newsletterRepository.findCampaignById(id);
  if (!cur || cur.status !== "SCHEDULED") return null;
  const updated = await newsletterRepository.updateCampaign(id, {
    status: "DRAFT",
    scheduledAt: null,
  });
  logAction(
    adminId,
    AuditAction.NEWSLETTER_CAMPAIGN_CANCEL_SCHEDULE,
    id,
    cur,
    updated,
    ip,
  );
  revalidateNewsletterAdmin();
  return updated;
}

export async function duplicateCampaign(
  id: string,
  adminId: string,
  ip?: string,
): Promise<NewsletterCampaign> {
  const cur = await newsletterRepository.findCampaignById(id);
  if (!cur) throw new Error("NOT_FOUND");
  const copy = await newsletterRepository.createCampaign({
    subjectAz: `${cur.subjectAz} (copy)`,
    subjectEn: cur.subjectEn ?? undefined,
    subjectRu: cur.subjectRu ?? undefined,
    previewAz: cur.previewAz ?? undefined,
    previewEn: cur.previewEn ?? undefined,
    previewRu: cur.previewRu ?? undefined,
    contentAz: cur.contentAz,
    contentEn: cur.contentEn ?? undefined,
    contentRu: cur.contentRu ?? undefined,
    targetLocale: cur.targetLocale ?? undefined,
    status: "DRAFT",
    sentCount: 0,
    openCount: 0,
    clickCount: 0,
  });
  logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_DUPLICATE, copy.id, null, { from: id }, ip);
  revalidateNewsletterAdmin();
  return copy;
}

export async function deleteCampaignFromAdmin(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const cur = await newsletterRepository.findCampaignById(id);
  if (!cur) return false;
  if (cur.status === "SENDING") {
    throw new Error("SENDING_LOCKED");
  }
  await newsletterRepository.deleteCampaign(id);
  logAction(adminId, AuditAction.NEWSLETTER_CAMPAIGN_DELETE, id, cur, null, ip);
  revalidateNewsletterAdmin();
  return true;
}

export async function dispatchDueScheduledCampaigns(
  actorId: string,
  maxChunks = 5,
): Promise<{ campaignId: string | null; chunks: number }> {
  const nextId = await newsletterRepository.findFirstDueScheduledCampaignId();
  if (!nextId) return { campaignId: null, chunks: 0 };
  let chunks = 0;
  for (let i = 0; i < maxChunks; i++) {
    const r = await processCampaignSendBatch(nextId, actorId);
    chunks += 1;
    if (!r.ok || r.done) break;
  }
  return { campaignId: nextId, chunks };
}

export const campaignService = {
  getCampaigns,
  getCampaignById,
  getCampaignEntity,
  getCampaignForEdit,
  createCampaignFromAdmin,
  updateCampaignFromAdmin,
  sendTestCampaignEmail,
  processCampaignSendBatch,
  scheduleCampaign,
  cancelSchedule,
  duplicateCampaign,
  deleteCampaignFromAdmin,
  dispatchDueScheduledCampaigns,
};
