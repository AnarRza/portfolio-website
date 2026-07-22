/**
 * @file contact.repository.ts
 * @description Prisma-only persistence for `ContactSubmission` (PII); no business rules.
 *
 * WHY: Keeps SQL/Prisma out of route handlers and services testable with mocked prisma.
 * HOW: Thin wrappers around `findMany` / `update` / `deleteMany` with typed filter + sort DTOs.
 * ALTERNATIVES: Raw SQL for export (rejected: Prisma covers filters + portability).
 *
 * @dependencies @prisma/client, @/lib/db/prisma
 * @sideEffects database reads/writes
 */

import type {
  ContactSubmission,
  Prisma,
  SubmissionStatus,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type ContactFindAllOptions = {
  status?: SubmissionStatus;
  limit?: number;
  offset?: number;
};

export type LeadRepoFilter = {
  status?: SubmissionStatus;
  priority?: string;
  q?: string;
  createdFrom?: Date;
  createdTo?: Date;
  /** When false/undefined, rows with `archivedAt` set are excluded from list/export counts. */
  includeArchived?: boolean;
};

export type LeadRepoSort = {
  field: "createdAt" | "updatedAt" | "name" | "priority";
  dir: "asc" | "desc";
};

function buildLeadWhere(filter: LeadRepoFilter): Prisma.ContactSubmissionWhereInput {
  const clauses: Prisma.ContactSubmissionWhereInput[] = [];

  if (!filter.includeArchived) {
    clauses.push({ archivedAt: null });
  }
  if (filter.status) {
    clauses.push({ status: filter.status });
  }
  if (filter.priority) {
    clauses.push({ priority: filter.priority });
  }
  const qTrim = filter.q?.trim();
  if (qTrim) {
    clauses.push({
      OR: [
        { name: { contains: qTrim, mode: "insensitive" } },
        { email: { contains: qTrim, mode: "insensitive" } },
        { message: { contains: qTrim, mode: "insensitive" } },
      ],
    });
  }
  if (filter.createdFrom || filter.createdTo) {
    clauses.push({
      createdAt: {
        ...(filter.createdFrom ? { gte: filter.createdFrom } : {}),
        ...(filter.createdTo ? { lte: filter.createdTo } : {}),
      },
    });
  }

  return clauses.length === 0 ? {} : { AND: clauses };
}

function orderByFromSort(
  sort: LeadRepoSort,
): Prisma.ContactSubmissionOrderByWithRelationInput {
  const dir = sort.dir;
  switch (sort.field) {
    case "name":
      return { name: dir };
    case "priority":
      return { priority: dir };
    case "updatedAt":
      return { updatedAt: dir };
    default:
      return { createdAt: dir };
  }
}

async function create(
  data: Prisma.ContactSubmissionCreateInput,
): Promise<ContactSubmission> {
  return prisma.contactSubmission.create({ data });
}

async function findAll(
  options: ContactFindAllOptions = {},
): Promise<ContactSubmission[]> {
  const { status, limit, offset } = options;

  return prisma.contactSubmission.findMany({
    where: status !== undefined ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: offset,
  });
}

async function findById(id: string): Promise<ContactSubmission | null> {
  return prisma.contactSubmission.findUnique({ where: { id } });
}

async function updateStatus(
  id: string,
  status: SubmissionStatus,
): Promise<ContactSubmission> {
  return prisma.contactSubmission.update({
    where: { id },
    data: { status },
  });
}

async function deleteById(id: string): Promise<ContactSubmission> {
  return prisma.contactSubmission.delete({ where: { id } });
}

async function update(
  id: string,
  data: Prisma.ContactSubmissionUpdateInput,
): Promise<ContactSubmission> {
  return prisma.contactSubmission.update({
    where: { id },
    data,
  });
}

async function findManyLeads(
  filter: LeadRepoFilter,
  opts: { skip: number; take: number; sort: LeadRepoSort },
): Promise<ContactSubmission[]> {
  return prisma.contactSubmission.findMany({
    where: buildLeadWhere(filter),
    orderBy: orderByFromSort(opts.sort),
    skip: opts.skip,
    take: opts.take,
  });
}

async function countLeads(filter: LeadRepoFilter): Promise<number> {
  return prisma.contactSubmission.count({
    where: buildLeadWhere(filter),
  });
}

async function countGroupedByStatus(): Promise<
  Partial<Record<SubmissionStatus, number>>
> {
  const rows = await prisma.contactSubmission.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const out: Partial<Record<SubmissionStatus, number>> = {};
  for (const row of rows) {
    out[row.status] = row._count._all;
  }
  return out;
}

async function countCreatedSince(since: Date): Promise<number> {
  return prisma.contactSubmission.count({
    where: { createdAt: { gte: since } },
  });
}

async function getLeadStats(weekStart: Date): Promise<{
  total: number;
  newCount: number;
  replied: number;
  archived: number;
  thisWeek: number;
}> {
  const rows = await prisma.$queryRaw<
    Array<{
      total: bigint;
      newcount: bigint;
      replied: bigint;
      archived: bigint;
      thisweek: bigint;
    }>
  >`
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'NEW' AND "archivedAt" IS NULL) AS newcount,
      COUNT(*) FILTER (WHERE status = 'REPLIED' AND "archivedAt" IS NULL) AS replied,
      COUNT(*) FILTER (WHERE "archivedAt" IS NOT NULL) AS archived,
      COUNT(*) FILTER (WHERE "createdAt" >= ${weekStart}) AS thisweek
    FROM "ContactSubmission"
  `;
  const row = rows[0];
  return {
    total: Number(row?.total ?? 0),
    newCount: Number(row?.newcount ?? 0),
    replied: Number(row?.replied ?? 0),
    archived: Number(row?.archived ?? 0),
    thisWeek: Number(row?.thisweek ?? 0),
  };
}

async function findManyLeadsForExport(
  filter: LeadRepoFilter,
  sort: LeadRepoSort,
): Promise<ContactSubmission[]> {
  return prisma.contactSubmission.findMany({
    where: buildLeadWhere(filter),
    orderBy: orderByFromSort(sort),
    take: 10_000,
  });
}

async function bulkUpdateMany(
  ids: string[],
  data: Prisma.ContactSubmissionUpdateManyMutationInput,
): Promise<number> {
  const res = await prisma.contactSubmission.updateMany({
    where: { id: { in: ids } },
    data,
  });
  return res.count;
}

async function bulkHardDelete(ids: string[]): Promise<number> {
  const res = await prisma.contactSubmission.deleteMany({
    where: { id: { in: ids } },
  });
  return res.count;
}

async function bulkMarkRead(ids: string[]): Promise<number> {
  const res = await prisma.contactSubmission.updateMany({
    where: { id: { in: ids }, archivedAt: null },
    data: { status: "READ" },
  });
  return res.count;
}

export const contactRepository = {
  create,
  findAll,
  findById,
  updateStatus,
  update,
  delete: deleteById,
  findManyLeads,
  countLeads,
  countGroupedByStatus,
  countCreatedSince,
  getLeadStats,
  findManyLeadsForExport,
  bulkUpdateMany,
  bulkHardDelete,
  bulkMarkRead,
};
