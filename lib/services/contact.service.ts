/**
 * @file contact.service.ts
 * @description Contact form ingestion, Resend notifications, and CRM lead operations with audit logging.
 *
 * WHY: Routes stay thin; all PII + business rules live here for reuse by `/api/contact` and admin APIs.
 * HOW: Zod at boundary → repository → `logAction` on admin mutations; HTML emails via `renderToStaticMarkup` templates.
 * ALTERNATIVES: Temporal workflows for email retries (rejected: fire-and-forget + Resend idempotency is enough at this scale).
 *
 * @dependencies @prisma/client, @/lib/repositories/contact.repository, @/lib/audit/*, @/lib/email, templates
 * @sideEffects Prisma writes, AuditLog (async), outbound email (Resend)
 */

import { createHash } from "crypto";

import type {
  ContactSubmission,
  Prisma,
  SubmissionStatus,
} from "@prisma/client";
import { ZodError } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { renderNewLeadEmailHtml } from "@/lib/email/templates/new-lead";
import { renderThankYouEmailHtml } from "@/lib/email/templates/thank-you";
import { sendEmail } from "@/lib/email";
import { prisma } from "@/lib/db/prisma";
import { analyticsService } from "@/lib/services/analytics.service";
import { webhookService } from "@/lib/services/webhook.service";
import {
  contactRepository,
  type LeadRepoFilter,
  type LeadRepoSort,
} from "@/lib/repositories/contact.repository";
import type { ContactFormInput, LeadPatchBody } from "@/lib/validations/lead.schema";
import { contactFormSchema, leadFilterQuerySchema } from "@/lib/validations/lead.schema";

export class ContactValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Contact validation failed");
    this.name = "ContactValidationError";
  }
}

export type SubmitContactRaw = Record<string, unknown>;

function hashContactIp(ip: string): string {
  const pepper =
    process.env.CONTACT_IP_HASH_SECRET ??
    process.env.AUDIT_LOG_PEPPER ??
    "dev-only-pepper";
  return createHash("sha256").update(`${ip}|${pepper}`).digest("hex");
}

function buildContactSourcePayload(input: {
  company: string;
  budget: string;
  projectTypes: string[];
  contactMethod: string;
  preferredTime: string;
  userAgent: string;
}): string {
  return JSON.stringify({
    company: input.company,
    budget: input.budget,
    projectTypes: input.projectTypes,
    contactMethod: input.contactMethod,
    preferredTime: input.preferredTime,
    userAgent: input.userAgent.slice(0, 200),
  });
}

export function parseSourceObject(source: string | null): Record<string, unknown> {
  if (!source) return {};
  try {
    const v = JSON.parse(source) as unknown;
    return v && typeof v === "object" && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function subjectFromMessage(message: string): string {
  const line =
    message
      .split(/\r?\n/)
      .map((s) => s.trim())
      .find((s) => s.length > 0) ?? "";
  if (!line) return "Contact inquiry";
  return line.length > 120 ? `${line.slice(0, 117)}…` : line;
}

export type LeadAdminDto = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  subject: string;
  message: string;
  status: SubmissionStatus;
  priority: string;
  adminNote: string | null;
  repliedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isUnread: boolean;
};

function toLeadDto(row: ContactSubmission): LeadAdminDto {
  const extras = parseSourceObject(row.source);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    company: typeof extras.company === "string" ? extras.company : "",
    subject: subjectFromMessage(row.message),
    message: row.message,
    status: row.status,
    priority: row.priority,
    adminNote: row.adminNote ?? null,
    repliedAt: row.repliedAt?.toISOString() ?? null,
    archivedAt: row.archivedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    isUnread: row.status === "NEW" && !row.archivedAt,
  };
}

function parseDateRangeBoundaries(
  fromStr?: string,
  toStr?: string,
):
  | { ok: true; createdFrom?: Date; createdTo?: Date }
  | { ok: false; error: string } {
  if (!fromStr && !toStr) {
    return { ok: true, createdFrom: undefined, createdTo: undefined };
  }

  const parseOne = (
    value: string | undefined,
    endOfDay: boolean,
  ): Date | undefined => {
    if (!value) return undefined;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return new Date(
        `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`,
      );
    }
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d;
  };

  const createdFrom = parseOne(fromStr, false);
  const createdTo = parseOne(toStr, true);

  if (fromStr && !createdFrom) {
    return { ok: false, error: "Invalid `from` date" };
  }
  if (toStr && !createdTo) {
    return { ok: false, error: "Invalid `to` date" };
  }
  if (createdFrom && createdTo && createdFrom > createdTo) {
    return { ok: false, error: "`from` must be before `to`" };
  }
  return { ok: true, createdFrom, createdTo };
}

function filterFromQuery(
  q: import("@/lib/validations/lead.schema").LeadFilterQuery,
  dates: { createdFrom?: Date; createdTo?: Date },
): LeadRepoFilter {
  return {
    ...(q.status ? { status: q.status } : {}),
    ...(q.priority ? { priority: q.priority } : {}),
    ...(q.search ? { q: q.search } : {}),
    ...(dates.createdFrom ? { createdFrom: dates.createdFrom } : {}),
    ...(dates.createdTo ? { createdTo: dates.createdTo } : {}),
    includeArchived: q.includeArchived === true,
  };
}

function sortFromQuery(
  q: import("@/lib/validations/lead.schema").LeadFilterQuery,
): LeadRepoSort {
  return { field: q.sortBy, dir: q.sortDir };
}

export async function sendNewLeadNotification(row: ContactSubmission): Promise<void> {
  const extras = parseSourceObject(row.source);
  const to =
    process.env.CONTACT_NOTIFY_EMAIL ??
    process.env.EMAIL_FROM ??
    "noreply@portfolio.dev";
  const html = renderNewLeadEmailHtml({
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    company: typeof extras.company === "string" ? extras.company : undefined,
    message: row.message,
  });
  const subject = `New lead: ${row.name}`;
  void sendEmail({ to, subject, html }).catch(() => {});
}

async function sendThankYouEmail(row: ContactSubmission): Promise<void> {
  const html = renderThankYouEmailHtml({ name: row.name });
  const subject = "We received your message";
  void sendEmail({ to: row.email, subject, html }).catch(() => {});
}

/**
 * Validates with {@link contactFormSchema}, stores submission, notifies staff + visitor (non-blocking).
 */
async function submitContact(
  raw: SubmitContactRaw,
  ip?: string,
): Promise<ContactSubmission> {
  const parsed = contactFormSchema.safeParse({
    ...raw,
    ip:
      ip ??
      (typeof raw.ip === "string" ? raw.ip : undefined) ??
      "unknown",
    userAgent:
      typeof raw.userAgent === "string" ? raw.userAgent : "",
    timestamp:
      typeof raw.timestamp === "string"
        ? raw.timestamp
        : new Date().toISOString(),
  });

  if (!parsed.success) {
    throw new ContactValidationError(parsed.error);
  }

  const data: ContactFormInput = parsed.data;
  const ipHash = hashContactIp(
    typeof data.ip === "string" && data.ip.length > 0 ? data.ip : "unknown",
  );

  const submission = await contactRepository.create({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message,
    status: "NEW",
    priority: "medium",
    source: buildContactSourcePayload({
      company: data.company,
      budget: data.budget,
      projectTypes: data.projectTypes,
      contactMethod: data.contactMethod,
      preferredTime: data.preferredTime,
      userAgent: data.userAgent ?? "",
    }),
    ipHash,
  });

  void sendNewLeadNotification(submission);
  void sendThankYouEmail(submission);
  void analyticsService.bumpContactSubmissions();
  void webhookService.sendWebhook("contact.new", {
    name: submission.name,
    email: submission.email,
    subject: subjectFromMessage(submission.message),
  });

  return submission;
}

async function getSubmissions(
  options: Parameters<typeof contactRepository.findAll>[0] = {},
): Promise<ContactSubmission[]> {
  return contactRepository.findAll(options);
}

async function updateStatus(
  id: string,
  status: SubmissionStatus,
  adminId: string,
  ip?: string,
): Promise<ContactSubmission> {
  const before = await contactRepository.findById(id);
  const updated = await contactRepository.updateStatus(id, status);
  logAction(
    adminId,
    AuditAction.CONTACT_STATUS_UPDATE,
    id,
    before ? { status: before.status } : undefined,
    { status: updated.status },
    ip,
  );
  return updated;
}

const LEGACY_STATUS_FROM_DB: Record<
  SubmissionStatus,
  "pending" | "contacted" | "completed"
> = {
  NEW: "pending",
  READ: "contacted",
  REPLIED: "contacted",
  ARCHIVED: "completed",
  SPAM: "completed",
};

function legacyStatusToEnum(raw: string): SubmissionStatus {
  const k = raw.toLowerCase();
  if (k === "pending" || k === "new") return "NEW";
  if (k === "contacted" || k === "read") return "READ";
  if (k === "qualified" || k === "replied") return "REPLIED";
  if (k === "completed" || k === "closed" || k === "archived") return "ARCHIVED";
  if (k === "spam") return "SPAM";
  return "NEW";
}

export function formatSubmissionForAdmin(
  row: ContactSubmission,
): Record<string, unknown> {
  const extras = parseSourceObject(row.source);
  const projectTypes = Array.isArray(extras.projectTypes)
    ? (extras.projectTypes as unknown[]).filter(
        (x): x is string => typeof x === "string",
      )
    : [];

  return {
    id: row.id,
    timestamp: row.createdAt.toISOString(),
    name: row.name,
    email: row.email,
    phone: row.phone ?? "",
    company: typeof extras.company === "string" ? extras.company : "",
    budget: typeof extras.budget === "string" ? extras.budget : "",
    projectTypes,
    message: row.message,
    contactMethod:
      typeof extras.contactMethod === "string" ? extras.contactMethod : "",
    preferredTime:
      typeof extras.preferredTime === "string" ? extras.preferredTime : "",
    hasAttachment: Boolean(extras.hasAttachment),
    attachmentName:
      typeof extras.attachmentName === "string" ? extras.attachmentName : "",
    status: LEGACY_STATUS_FROM_DB[row.status],
    read: row.status !== "NEW",
    ip: "",
  };
}

async function getSubmissionsLegacyForAdmin(): Promise<Record<string, unknown>[]> {
  const rows = await contactRepository.findAll();
  return rows.map(formatSubmissionForAdmin);
}

async function patchSubmissionFromAdmin(
  id: string,
  patch: { status?: string; read?: boolean },
  adminId: string,
  ip?: string,
): Promise<ContactSubmission | null> {
  const before = await contactRepository.findById(id);
  if (!before) return null;

  const data: Prisma.ContactSubmissionUpdateInput = {};

  if (patch.read !== undefined) {
    if (patch.read && before.status === "NEW") {
      data.status = "READ";
    }
  }

  if (patch.status !== undefined) {
    data.status = legacyStatusToEnum(patch.status);
  }

  if (Object.keys(data).length === 0) {
    return before;
  }

  const updated = await contactRepository.update(id, data);
  logAction(
    adminId,
    AuditAction.CONTACT_PATCH,
    id,
    { status: before.status },
    { status: updated.status },
    ip,
  );
  return updated;
}

async function deleteSubmissionFromAdmin(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const before = await contactRepository.findById(id);
  if (!before) return false;
  await contactRepository.delete(id);
  logAction(
    adminId,
    AuditAction.CONTACT_DELETE,
    id,
    { email: before.email },
    undefined,
    ip,
  );
  return true;
}

async function softArchiveFromAdmin(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const before = await contactRepository.findById(id);
  if (!before) return false;
  await contactRepository.update(id, {
    status: "ARCHIVED",
    archivedAt: new Date(),
  });
  logAction(
    adminId,
    AuditAction.CONTACT_SOFT_ARCHIVE,
    id,
    { status: before.status, archivedAt: before.archivedAt },
    { status: "ARCHIVED" },
    ip,
  );
  return true;
}

export type LeadsListResult =
  | {
      ok: true;
      data: LeadAdminDto[];
      total: number;
      page: number;
      totalPages: number;
    }
  | { ok: false; error: string };

export async function getLeadsForAdmin(
  searchParams: Record<string, string | undefined>,
): Promise<LeadsListResult> {
  const parsed = leadFilterQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const q = parsed.data;
  const dates = parseDateRangeBoundaries(q.from, q.to);
  if (dates.ok === false) {
    return { ok: false, error: dates.error };
  }
  const filter = filterFromQuery(q, dates);
  const sort = sortFromQuery(q);
  const skip = (q.page - 1) * q.limit;

  const [rows, total] = await Promise.all([
    contactRepository.findManyLeads(filter, { skip, take: q.limit, sort }),
    contactRepository.countLeads(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / q.limit));

  return {
    ok: true,
    data: rows.map(toLeadDto),
    total,
    page: q.page,
    totalPages,
  };
}

export async function getLeadById(id: string): Promise<LeadAdminDto | null> {
  const row = await contactRepository.findById(id);
  return row ? toLeadDto(row) : null;
}

export async function processLeadPatch(
  id: string,
  patch: LeadPatchBody,
  adminId: string,
  ip?: string,
): Promise<LeadAdminDto | null> {
  const before = await contactRepository.findById(id);
  if (!before) return null;

  const data: Prisma.ContactSubmissionUpdateInput = {};

  if (patch.status !== undefined) {
    data.status = patch.status;
    if (patch.status === "REPLIED") {
      data.repliedAt = before.repliedAt ?? new Date();
    }
    if (patch.status === "ARCHIVED") {
      data.archivedAt = new Date();
    }
    if (
    patch.status !== undefined &&
    patch.status !== "ARCHIVED" &&
    before.archivedAt
  ) {
      data.archivedAt = null;
    }
  }
  if (patch.priority !== undefined) {
    data.priority = patch.priority;
  }
  if (patch.adminNote !== undefined) {
    data.adminNote = patch.adminNote;
  }

  const updated = await contactRepository.update(id, data);
  logAction(
    adminId,
    AuditAction.CONTACT_PATCH,
    id,
    {
      status: before.status,
      priority: before.priority,
      adminNote: before.adminNote,
      repliedAt: before.repliedAt,
      archivedAt: before.archivedAt,
    },
    {
      status: updated.status,
      priority: updated.priority,
      adminNote: updated.adminNote,
      repliedAt: updated.repliedAt,
      archivedAt: updated.archivedAt,
    },
    ip,
  );
  return toLeadDto(updated);
}

export async function processBulkAction(
  ids: string[],
  action: "archive" | "delete" | "markRead",
  adminId: string,
  ip?: string,
): Promise<{ affected: number }> {
  const unique = Array.from(new Set(ids));
  if (action === "delete") {
    const affected = await contactRepository.bulkHardDelete(unique);
    logAction(
      adminId,
      AuditAction.CONTACT_BULK,
      "bulk-delete",
      undefined,
      { ids: unique, affected },
      ip,
    );
    return { affected };
  }
  if (action === "archive") {
    const affected = await contactRepository.bulkUpdateMany(unique, {
      status: "ARCHIVED",
      archivedAt: new Date(),
    });
    logAction(
      adminId,
      AuditAction.CONTACT_BULK,
      "bulk-archive",
      undefined,
      { ids: unique, affected },
      ip,
    );
    return { affected };
  }
  const affected = await contactRepository.bulkMarkRead(unique);
  logAction(
    adminId,
    AuditAction.CONTACT_BULK,
    "bulk-mark-read",
    undefined,
    { ids: unique, affected },
    ip,
  );
  return { affected };
}

function csvEscape(value: string): string {
  let v = value;
  if (/^[=+\-@\t\r]/.test(v)) {
    v = "'" + v;
  }
  if (/[",\n\r]/.test(v)) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

export async function exportLeadsCsv(
  searchParams: Record<string, string | undefined>,
): Promise<{ ok: true; csv: string; filename: string } | { ok: false; error: string }> {
  const parsed = leadFilterQuerySchema.safeParse({
    ...searchParams,
    page: "1",
    limit: "10000",
  });
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const q = parsed.data;
  const dates = parseDateRangeBoundaries(q.from, q.to);
  if (dates.ok === false) {
    return { ok: false, error: dates.error };
  }
  const filter = filterFromQuery(q, dates);
  const sort = sortFromQuery(q);
  const rows = await contactRepository.findManyLeadsForExport(filter, sort);

  const header = [
    "id",
    "createdAt",
    "name",
    "email",
    "phone",
    "status",
    "priority",
    "subject",
    "archivedAt",
  ];
  const lines = [header.join(",")];
  for (const row of rows) {
    const dto = toLeadDto(row);
    lines.push(
      [
        csvEscape(dto.id),
        csvEscape(dto.createdAt),
        csvEscape(dto.name),
        csvEscape(dto.email),
        csvEscape(dto.phone ?? ""),
        csvEscape(dto.status),
        csvEscape(dto.priority),
        csvEscape(dto.subject),
        csvEscape(dto.archivedAt ?? ""),
      ].join(","),
    );
  }
  const filename = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
  return { ok: true, csv: lines.join("\r\n"), filename };
}

function startOfWeekUtcMonday(d = new Date()): Date {
  const day = d.getUTCDay();
  const diff = day === 0 ? 6 : day - 1;
  const x = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
  );
  x.setUTCDate(x.getUTCDate() - diff);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

export type LeadStatsDto = {
  total: number;
  new: number;
  replied: number;
  archived: number;
  thisWeek: number;
};

export async function getLeadStats(): Promise<LeadStatsDto> {
  const weekStart = startOfWeekUtcMonday();
  const [total, newCount, replied, archived, thisWeek] = await Promise.all([
    prisma.contactSubmission.count(),
    prisma.contactSubmission.count({
      where: { status: "NEW", archivedAt: null },
    }),
    prisma.contactSubmission.count({
      where: { status: "REPLIED", archivedAt: null },
    }),
    prisma.contactSubmission.count({
      where: { archivedAt: { not: null } },
    }),
    contactRepository.countCreatedSince(weekStart),
  ]);

  return {
    total,
    new: newCount,
    replied,
    archived,
    thisWeek,
  };
}

export type LeadAuditEntry = {
  at: string;
  action: string;
  adminId: string;
  fromStatus?: string;
  toStatus?: string;
  fromRead?: boolean;
  toRead?: boolean;
};

export async function getLeadDetailWithHistory(
  id: string,
): Promise<{ lead: LeadAdminDto; history: LeadAuditEntry[] } | null> {
  const row = await contactRepository.findById(id);
  if (!row) return null;
  const logs = await prisma.auditLog.findMany({
    where: {
      target: id,
      action: {
        in: [AuditAction.CONTACT_STATUS_UPDATE, AuditAction.CONTACT_PATCH],
      },
    },
    orderBy: { createdAt: "asc" },
    select: {
      createdAt: true,
      action: true,
      adminId: true,
      before: true,
      after: true,
    },
  });
  const history: LeadAuditEntry[] = logs.map((log) => {
    const before = log.before as Record<string, unknown> | null;
    const after = log.after as Record<string, unknown> | null;
    return {
      at: log.createdAt.toISOString(),
      action: log.action,
      adminId: log.adminId,
      fromStatus:
        typeof before?.status === "string" ? before.status : undefined,
      toStatus: typeof after?.status === "string" ? after.status : undefined,
      fromRead: typeof before?.read === "boolean" ? before.read : undefined,
      toRead: typeof after?.read === "boolean" ? after.read : undefined,
    };
  });
  return { lead: toLeadDto(row), history };
}

export const contactService = {
  submitContact,
  getSubmissions,
  updateStatus,
  getSubmissionsLegacyForAdmin,
  patchSubmissionFromAdmin,
  deleteSubmissionFromAdmin,
  softArchiveFromAdmin,
  getLeadsForAdmin,
  getLeadById,
  processLeadPatch,
  processBulkAction,
  exportLeadsCsv,
  getLeadStats,
  sendNewLeadNotification,
  getLeadDetailWithHistory,
};
