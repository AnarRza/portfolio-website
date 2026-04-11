// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: CRM `/api/admin/leads` business rules — stats, filters, audit, PII shaping for admin UI.
// ⚡ WHY THIS APPROACH: Repository for queries; reuse `contactService.updateStatus` / delete for consistent audit actions.
// 🔄 ALTERNATIVES: GraphQL DataLoader; Prisma Accelerate cache (rejected: YAGNI for admin-only low-traffic routes).
// 🗄️ DATA FLOW: Route → leadsAdminService → contactRepository / prisma (audit) / contactService
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { ContactSubmission, SubmissionStatus } from "@prisma/client";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { prisma } from "@/lib/db/prisma";
import {
  contactRepository,
  type ContactSubmissionAdminFilter,
} from "@/lib/repositories/contact.repository";
import {
  contactService,
  parseSourceObject,
} from "@/lib/services/contact.service";
import type {
  AdminLeadsDeleteBody,
  AdminLeadsPatchBody,
  AdminLeadsQuery,
} from "@/lib/validation/admin-leads";

export type LeadStatusHistoryEntry = {
  at: string;
  action: string;
  adminId: string;
  fromStatus?: string;
  toStatus?: string;
  fromRead?: boolean;
  toRead?: boolean;
};

export type LeadAdminRow = {
  id: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  status: SubmissionStatus;
  read: boolean;
  phone?: string;
  createdAt: string;
  updatedAt: string;
};

function subjectFromMessage(message: string): string {
  const line =
    message
      .split(/\r?\n/)
      .map((s) => s.trim())
      .find((s) => s.length > 0) ?? "";
  if (!line) return "Contact inquiry";
  return line.length > 120 ? `${line.slice(0, 117)}…` : line;
}

function formatLead(row: ContactSubmission): LeadAdminRow {
  const extras = parseSourceObject(row.source);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    company: typeof extras.company === "string" ? extras.company : "",
    subject: subjectFromMessage(row.message),
    message: row.message,
    status: row.status,
    read: Boolean(extras.read),
    phone: row.phone ?? undefined,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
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

async function fetchStatusHistory(
  targetId: string,
): Promise<LeadStatusHistoryEntry[]> {
  const logs = await prisma.auditLog.findMany({
    where: {
      target: targetId,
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

  return logs.map((log) => {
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
}

async function applyReadUpdate(
  id: string,
  read: boolean,
  adminId: string,
  ip?: string,
): Promise<ContactSubmission | null> {
  const before = await contactRepository.findById(id);
  if (!before) return null;
  const source = parseSourceObject(before.source);
  const prevRead = Boolean(source.read);
  if (prevRead === read) {
    return before;
  }
  source.read = read;
  const updated = await contactRepository.update(id, {
    source: JSON.stringify(source),
  });
  logAction(
    adminId,
    AuditAction.CONTACT_PATCH,
    id,
    { read: prevRead },
    { read },
    ip,
  );
  return updated;
}

function toListFilter(
  query: AdminLeadsQuery,
  dates: { createdFrom?: Date; createdTo?: Date },
): ContactSubmissionAdminFilter {
  const status: SubmissionStatus | undefined =
    query.status === "ALL" ? undefined : query.status;
  return {
    ...(status ? { status } : {}),
    ...(query.q ? { q: query.q } : {}),
    ...(dates.createdFrom ? { createdFrom: dates.createdFrom } : {}),
    ...(dates.createdTo ? { createdTo: dates.createdTo } : {}),
  };
}

export async function getLeadAdminDetail(id: string): Promise<
  | { ok: true; lead: LeadAdminRow; statusHistory: LeadStatusHistoryEntry[] }
  | { ok: false; notFound: true }
> {
  const row = await contactRepository.findById(id);
  if (!row) return { ok: false, notFound: true };
  const statusHistory = await fetchStatusHistory(id);
  return {
    ok: true,
    lead: formatLead(row),
    statusHistory,
  };
}

export type LeadsListResult =
  | {
      ok: true;
      stats: {
        total: number;
        new: number;
        contacted: number;
        conversionPercent: number;
      };
      items: LeadAdminRow[];
      page: number;
      pageSize: number;
      totalCount: number;
    }
  | { ok: false; error: string };

export async function listLeadsForAdmin(
  query: Omit<AdminLeadsQuery, "id">,
): Promise<LeadsListResult> {
  const dates = parseDateRangeBoundaries(query.from, query.to);
  if (dates.ok === false) {
    return { ok: false, error: dates.error };
  }

  const filter = toListFilter(query, dates);
  const skip = (query.page - 1) * query.pageSize;

  const [items, totalCount, grouped] = await Promise.all([
    contactRepository.findManyFiltered(filter, {
      skip,
      take: query.pageSize,
    }),
    contactRepository.countFiltered(filter),
    contactRepository.countGroupedByStatus(),
  ]);

  const total = Object.values(grouped).reduce((acc, n) => acc + n, 0);
  const newCount = grouped.NEW ?? 0;
  const contactedCount = grouped.CONTACTED ?? 0;
  const closedCount = grouped.CLOSED ?? 0;
  const conversionPercent =
    total > 0 ? Math.round((closedCount / total) * 100) : 0;

  return {
    ok: true,
    stats: {
      total,
      new: newCount,
      contacted: contactedCount,
      conversionPercent,
    },
    items: items.map(formatLead),
    page: query.page,
    pageSize: query.pageSize,
    totalCount,
  };
}

export type LeadsMutationResult =
  | { ok: true; affected: number }
  | { ok: false; error: string; status?: number };

export async function patchLeadsForAdmin(
  body: AdminLeadsPatchBody,
  adminId: string,
  ip?: string,
): Promise<LeadsMutationResult> {
  const ids =
    body.mode === "single" ? [body.id] : Array.from(new Set(body.ids));

  for (const id of ids) {
    if (!(await contactRepository.findById(id))) {
      return { ok: false, error: `Lead not found: ${id}`, status: 404 };
    }
  }

  for (const id of ids) {
    if (body.status !== undefined) {
      await contactService.updateStatus(id, body.status, adminId, ip);
    }
    if (body.read !== undefined) {
      const updated = await applyReadUpdate(id, body.read, adminId, ip);
      if (!updated) {
        return { ok: false, error: `Lead not found: ${id}`, status: 404 };
      }
    }
  }

  return { ok: true, affected: ids.length };
}

export async function deleteLeadsForAdmin(
  body: AdminLeadsDeleteBody,
  adminId: string,
  ip?: string,
): Promise<LeadsMutationResult> {
  const ids = body.mode === "single" ? [body.id] : Array.from(new Set(body.ids));
  for (const id of ids) {
    if (!(await contactRepository.findById(id))) {
      return { ok: false, error: `Lead not found: ${id}`, status: 404 };
    }
  }
  for (const id of ids) {
    await contactService.deleteSubmissionFromAdmin(id, adminId, ip);
  }
  return { ok: true, affected: ids.length };
}
