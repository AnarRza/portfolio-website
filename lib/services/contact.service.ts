// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Contact form pipeline — validate, hash IP, persist, notify staff
// ⚡ WHY THIS APPROACH: Zod at boundary; repository for writes; email non-blocking
// 🔄 ALTERNATIVES: Save-then-validate; queue worker (scale later)
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { createHash } from "crypto";

import type {
  ContactSubmission,
  Prisma,
  SubmissionStatus,
} from "@prisma/client";
import { ZodError } from "zod";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { sendEmail } from "@/lib/email";
import { contactRepository } from "@/lib/repositories/contact.repository";
import { serverContactSchema } from "@/lib/validation";

export class ContactValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Contact validation failed");
    this.name = "ContactValidationError";
  }
}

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

async function notifyStaffNewContact(data: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<void> {
  const to =
    process.env.CONTACT_NOTIFY_EMAIL ??
    process.env.EMAIL_FROM ??
    "noreply@portfolio.dev";
  const subject = `New contact: ${data.name}`;
  const html = `
    <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
    <p><strong>Phone:</strong> ${escapeHtml(data.phone || "—")}</p>
    <p><strong>Message:</strong></p>
    <pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(data.message)}</pre>
  `;
  void sendEmail({ to, subject, html }).catch(() => {});
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type SubmitContactRaw = Record<string, unknown>;

/**
 * Validates with {@link serverContactSchema}, stores submission, emails staff (fire-and-forget).
 * @param ip Client IP when not already present on `raw`
 */
async function submitContact(
  raw: SubmitContactRaw,
  ip?: string,
): Promise<ContactSubmission> {
  const parsed = serverContactSchema.safeParse({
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

  const data = parsed.data;
  const ipHash = hashContactIp(data.ip);

  const submission = await contactRepository.create({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    message: data.message,
    status: "NEW",
    source: buildContactSourcePayload({
      company: data.company,
      budget: data.budget,
      projectTypes: data.projectTypes,
      contactMethod: data.contactMethod,
      preferredTime: data.preferredTime,
      userAgent: data.userAgent,
    }),
    ipHash,
  });

  void notifyStaffNewContact({
    name: data.name,
    email: data.email,
    phone: data.phone,
    message: data.message,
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
  CONTACTED: "contacted",
  QUALIFIED: "contacted",
  CLOSED: "completed",
  SPAM: "completed",
};

function legacyStatusToEnum(raw: string): SubmissionStatus {
  const k = raw.toLowerCase();
  if (k === "pending") return "NEW";
  if (k === "contacted") return "CONTACTED";
  if (k === "completed") return "CLOSED";
  return "NEW";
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
    read: Boolean(extras.read),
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

  const source = parseSourceObject(before.source);
  if (patch.read !== undefined) {
    source.read = patch.read;
  }

  const data: Prisma.ContactSubmissionUpdateInput = {
    source: JSON.stringify(source),
  };

  if (patch.status !== undefined) {
    data.status = legacyStatusToEnum(patch.status);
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

export const contactService = {
  submitContact,
  getSubmissions,
  updateStatus,
  getSubmissionsLegacyForAdmin,
  patchSubmissionFromAdmin,
  deleteSubmissionFromAdmin,
};
