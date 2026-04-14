/**
 * @file testimonial.service.ts
 * @description Testimonial CRM + public ingestion: validation, Prisma via repository, audit, Resend emails.
 *
 * WHY: Routes stay thin; mutations stay consistent with `AuditAction` + revalidation at edges.
 * HOW: Zod at boundaries → repository → `logAction` on admin writes; public submit logs `AUDIT_ACTOR_SYSTEM`.
 * ALTERNATIVES: Queue workers for email (rejected: fire-and-forget Resend matches contact flow).
 *
 * @dependencies @prisma/client, @/lib/repositories/testimonial.repository, @/lib/audit/*, @/lib/email
 * @sideEffects Prisma writes, AuditLog, outbound email
 */

import type { Prisma, Testimonial, TestimonialStatus } from "@prisma/client";
import { ZodError } from "zod";

import { AuditAction, AUDIT_ACTOR_SYSTEM } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { sendEmail } from "@/lib/email";
import { renderNewTestimonialEmailHtml } from "@/lib/email/templates/new-testimonial";
import { renderTestimonialThankYouEmailHtml } from "@/lib/email/templates/testimonial-thank-you";
import { testimonialRepository } from "@/lib/repositories/testimonial.repository";
import { webhookService } from "@/lib/services/webhook.service";
import {
  testimonialCreateSchema,
  testimonialFilterQuerySchema,
  testimonialReorderSchema,
  testimonialUpdateSchema,
  type PublicTestimonialSubmitInput,
  type TestimonialCreateInput,
  publicTestimonialSubmitSchema,
} from "@/lib/validations/testimonial.schema";

export class TestimonialValidationError extends Error {
  constructor(public readonly zodError: ZodError) {
    super("Testimonial validation failed");
    this.name = "TestimonialValidationError";
  }
}

export type TestimonialAdminRow = {
  id: string;
  status: TestimonialStatus;
  featured: boolean;
  sortOrder: number;
  rating: number;
  nameAz: string;
  nameEn: string | null;
  nameRu: string | null;
  companyAz: string | null;
  companyEn: string | null;
  companyRu: string | null;
  positionAz: string | null;
  positionEn: string | null;
  positionRu: string | null;
  textAz: string;
  textEn: string | null;
  textRu: string | null;
  email: string | null;
  avatarUrl: string | null;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedBy: string | null;
};

/** Legacy `/api/testimonials` card shape for existing `Testimonials` section. */
export type PublicTestimonialLegacy = {
  id: string;
  name: { az: string; en: string; ru: string };
  role: { az: string; en: string; ru: string };
  company: { az: string; en: string; ru: string };
  text: { az: string; en: string; ru: string };
  rating: number;
  avatar?: string;
  logoUrl?: string;
  enabled: boolean;
  order: number;
  approved: boolean;
};

function tri(
  az: string,
  en: string | null | undefined,
  ru: string | null | undefined,
): { az: string; en: string; ru: string } {
  return {
    az,
    en: en && en.length > 0 ? en : az,
    ru: ru && ru.length > 0 ? ru : az,
  };
}

function toAdminRow(row: Testimonial): TestimonialAdminRow {
  return {
    id: row.id,
    status: row.status,
    featured: row.featured,
    sortOrder: row.sortOrder,
    rating: row.rating,
    nameAz: row.nameAz,
    nameEn: row.nameEn,
    nameRu: row.nameRu,
    companyAz: row.companyAz,
    companyEn: row.companyEn,
    companyRu: row.companyRu,
    positionAz: row.positionAz,
    positionEn: row.positionEn,
    positionRu: row.positionRu,
    textAz: row.textAz,
    textEn: row.textEn,
    textRu: row.textRu,
    email: row.email,
    avatarUrl: row.avatarUrl,
    logoUrl: row.logoUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    approvedAt: row.approvedAt?.toISOString() ?? null,
    approvedBy: row.approvedBy,
  };
}

function toPublicLegacy(row: Testimonial): PublicTestimonialLegacy {
  return {
    id: row.id,
    name: tri(row.nameAz, row.nameEn, row.nameRu),
    role: tri(
      row.positionAz ?? "",
      row.positionEn,
      row.positionRu,
    ),
    company: tri(
      row.companyAz ?? "",
      row.companyEn,
      row.companyRu,
    ),
    text: tri(row.textAz, row.textEn, row.textRu),
    rating: row.rating,
    avatar: row.avatarUrl ?? undefined,
    logoUrl: row.logoUrl ?? undefined,
    enabled: row.status === "APPROVED",
    order: row.sortOrder,
    approved: row.status === "APPROVED",
  };
}

function notifyTo(): string {
  return (
    process.env.TESTIMONIAL_NOTIFY_EMAIL ??
    process.env.CONTACT_NOTIFY_EMAIL ??
    process.env.EMAIL_FROM ??
    "noreply@portfolio.dev"
  );
}

async function sendAdminNewTestimonialEmail(row: Testimonial): Promise<void> {
  const html = renderNewTestimonialEmailHtml({
    id: row.id,
    name: row.nameAz,
    email: row.email ?? "",
    company: row.companyAz ?? undefined,
    position: row.positionAz ?? undefined,
    rating: row.rating,
    text: row.textAz,
  });
  const subject = `New testimonial: ${row.nameAz}`;
  void sendEmail({ to: notifyTo(), subject, html }).catch(() => {});
}

async function sendTestimonialThankYou(
  email: string,
  name: string,
): Promise<void> {
  const html = renderTestimonialThankYouEmailHtml({ name });
  const subject = "We received your testimonial";
  void sendEmail({ to: email, subject, html }).catch(() => {});
}

export type TestimonialsAdminListResult =
  | {
      ok: true;
      data: TestimonialAdminRow[];
      total: number;
      page: number;
    }
  | { ok: false; error: string };

export async function getTestimonialsForAdmin(
  searchParams: Record<string, string | undefined>,
): Promise<TestimonialsAdminListResult> {
  const parsed = testimonialFilterQuerySchema.safeParse(searchParams);
  if (!parsed.success) {
    return { ok: false, error: "Invalid query" };
  }
  const q = parsed.data;
  const filter = {
    ...(q.status ? { status: q.status } : {}),
    ...(q.featured !== undefined ? { featured: q.featured } : {}),
  };
  const sort = { field: q.sortBy, dir: q.sortDir };
  const skip = (q.page - 1) * q.limit;

  const [rows, total] = await Promise.all([
    testimonialRepository.findManyForAdmin(filter, { skip, take: q.limit, sort }),
    testimonialRepository.countForAdmin(filter),
  ]);

  return {
    ok: true,
    data: rows.map(toAdminRow),
    total,
    page: q.page,
  };
}

export async function getTestimonialStats(): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  featured: number;
}> {
  return testimonialRepository.countByStatusBuckets();
}

export async function getTestimonialByIdAdmin(
  id: string,
): Promise<TestimonialAdminRow | null> {
  const row = await testimonialRepository.findById(id);
  return row ? toAdminRow(row) : null;
}

export async function getPublicLegacyItems(
  featuredOnly: boolean,
): Promise<PublicTestimonialLegacy[]> {
  const rows = featuredOnly
    ? await testimonialRepository.findFeaturedApproved()
    : await testimonialRepository.findApprovedOrdered();
  return rows.map(toPublicLegacy);
}

function createInputFromAdminCreate(
  v: TestimonialCreateInput,
): Prisma.TestimonialCreateInput {
  return {
    status: v.status ?? "APPROVED",
    featured: v.featured ?? false,
    sortOrder: 0,
    rating: v.rating,
    nameAz: v.nameAz,
    nameEn: v.nameEn ?? null,
    nameRu: v.nameRu ?? null,
    companyAz: v.companyAz ?? null,
    companyEn: v.companyEn ?? null,
    companyRu: v.companyRu ?? null,
    positionAz: v.positionAz ?? null,
    positionEn: v.positionEn ?? null,
    positionRu: v.positionRu ?? null,
    textAz: v.textAz,
    textEn: v.textEn ?? null,
    textRu: v.textRu ?? null,
    email: v.email ?? null,
    avatarUrl: v.avatarUrl ?? null,
    logoUrl: v.logoUrl ?? null,
  };
}

export async function createTestimonialFromAdmin(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<TestimonialAdminRow> {
  const parsed = testimonialCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TestimonialValidationError(parsed.error);
  }
  const row = await testimonialRepository.create(
    createInputFromAdminCreate(parsed.data),
  );
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_CREATE,
    row.id,
    undefined,
    { status: row.status, featured: row.featured },
    ip,
  );
  return toAdminRow(row);
}

function stripUndefined<T extends Record<string, unknown>>(o: T): Partial<T> {
  const out: Partial<T> = {};
  for (const k of Object.keys(o) as (keyof T)[]) {
    if (o[k] !== undefined) out[k] = o[k];
  }
  return out;
}

export async function updateTestimonialFromAdmin(
  id: string,
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<TestimonialAdminRow | null> {
  const parsed = testimonialUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TestimonialValidationError(parsed.error);
  }
  const before = await testimonialRepository.findById(id);
  if (!before) return null;
  const patch = { ...parsed.data };
  if (patch.avatarUrl === "") patch.avatarUrl = null;
  if (patch.logoUrl === "") patch.logoUrl = null;
  const data = stripUndefined(patch) as Prisma.TestimonialUpdateInput;
  const updated = await testimonialRepository.update(id, data);
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_UPDATE,
    id,
    toAdminRow(before),
    toAdminRow(updated),
    ip,
  );
  return toAdminRow(updated);
}

export async function approveTestimonial(
  id: string,
  adminId: string,
  ip?: string,
): Promise<TestimonialAdminRow | null> {
  const before = await testimonialRepository.findById(id);
  if (!before || before.status !== "PENDING") return null;
  const updated = await testimonialRepository.update(id, {
    status: "APPROVED",
    approvedAt: new Date(),
    approvedBy: adminId,
  });
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_STATUS,
    id,
    { status: before.status },
    { status: updated.status, approvedBy: adminId },
    ip,
  );
  return toAdminRow(updated);
}

export async function rejectTestimonial(
  id: string,
  adminId: string,
  ip?: string,
): Promise<TestimonialAdminRow | null> {
  const before = await testimonialRepository.findById(id);
  if (!before || before.status !== "PENDING") return null;
  const updated = await testimonialRepository.update(id, {
    status: "REJECTED",
    approvedAt: null,
    approvedBy: null,
  });
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_STATUS,
    id,
    { status: before.status },
    { status: updated.status },
    ip,
  );
  return toAdminRow(updated);
}

export async function toggleFeaturedTestimonial(
  id: string,
  adminId: string,
  ip?: string,
): Promise<TestimonialAdminRow | null> {
  const before = await testimonialRepository.findById(id);
  if (!before) return null;
  const nextFeatured = !before.featured;
  if (nextFeatured && before.status !== "APPROVED") {
    return null;
  }
  const updated = await testimonialRepository.update(id, {
    featured: nextFeatured,
  });
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_UPDATE,
    id,
    { featured: before.featured },
    { featured: updated.featured },
    ip,
  );
  return toAdminRow(updated);
}

export async function reorderApprovedTestimonials(
  raw: unknown,
  adminId: string,
  ip?: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = testimonialReorderSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Invalid body" };
  }
  const ids = parsed.data.ids;
  const approved = await testimonialRepository.findApprovedOrdered();
  const expected = approved.map((r) => r.id);
  if (expected.length !== ids.length) {
    return { ok: false, error: "ID list must match all approved testimonials" };
  }
  const setExp = new Set(expected);
  for (const id of ids) {
    if (!setExp.has(id)) {
      return { ok: false, error: "Invalid or non-approved id in list" };
    }
  }
  await testimonialRepository.updateSortOrders(ids);
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_REORDER,
    "testimonials",
    { order: expected },
    { order: ids },
    ip,
  );
  return { ok: true };
}

export async function deleteTestimonialFromAdmin(
  id: string,
  adminId: string,
  ip?: string,
): Promise<boolean> {
  const before = await testimonialRepository.findById(id);
  if (!before) return false;
  await testimonialRepository.delete(id);
  logAction(
    adminId,
    AuditAction.TESTIMONIAL_DELETE,
    id,
    { status: before.status, nameAz: before.nameAz },
    undefined,
    ip,
  );
  return true;
}

export async function submitPublicTestimonial(
  raw: unknown,
  ip?: string,
): Promise<{ id: string }> {
  const parsed = publicTestimonialSubmitSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TestimonialValidationError(parsed.error);
  }
  const data: PublicTestimonialSubmitInput = parsed.data;
  const row = await testimonialRepository.create({
    status: "PENDING",
    featured: false,
    sortOrder: 0,
    rating: data.rating,
    nameAz: data.name.trim(),
    nameEn: null,
    nameRu: null,
    companyAz: data.company.trim() ? data.company.trim() : null,
    companyEn: null,
    companyRu: null,
    positionAz: data.position.trim() ? data.position.trim() : null,
    positionEn: null,
    positionRu: null,
    textAz: data.text.trim(),
    textEn: null,
    textRu: null,
    email: data.email.trim(),
    avatarUrl: null,
    logoUrl: null,
  });
  logAction(
    AUDIT_ACTOR_SYSTEM,
    AuditAction.TESTIMONIAL_PUBLIC_SUBMIT,
    row.id,
    undefined,
    { id: row.id },
    ip,
  );
  void sendAdminNewTestimonialEmail(row);
  void sendTestimonialThankYou(data.email.trim(), data.name.trim());
  void webhookService.sendWebhook("testimonial.new", {
    name: row.nameAz,
    email: row.email ?? "",
  });
  return { id: row.id };
}

export const testimonialService = {
  getTestimonialsForAdmin,
  getTestimonialStats,
  getTestimonialByIdAdmin,
  getPublicLegacyItems,
  createTestimonialFromAdmin,
  updateTestimonialFromAdmin,
  approveTestimonial,
  rejectTestimonial,
  toggleFeaturedTestimonial,
  reorderApprovedTestimonials,
  deleteTestimonialFromAdmin,
  submitPublicTestimonial,
};
