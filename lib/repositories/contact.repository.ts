// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Centralize ContactSubmission persistence (PII — keep access narrow)
// ⚡ WHY THIS APPROACH: Typed Prisma filters for status + pagination
// 🔄 ALTERNATIVES: ORM-free SQL; store in KV (rejected: relational reporting needs SQL)
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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

export type ContactSubmissionAdminFilter = {
  status?: SubmissionStatus;
  q?: string;
  createdFrom?: Date;
  createdTo?: Date;
};

function buildAdminWhere(
  filter: ContactSubmissionAdminFilter,
): Prisma.ContactSubmissionWhereInput {
  const { status, q, createdFrom, createdTo } = filter;
  const search =
    q && q.trim().length > 0
      ? ({
          OR: [
            { name: { contains: q.trim(), mode: "insensitive" } },
            { email: { contains: q.trim(), mode: "insensitive" } },
            { message: { contains: q.trim(), mode: "insensitive" } },
          ],
        } satisfies Prisma.ContactSubmissionWhereInput)
      : undefined;

  const createdAt =
    createdFrom || createdTo
      ? {
          ...(createdFrom ? { gte: createdFrom } : {}),
          ...(createdTo ? { lte: createdTo } : {}),
        }
      : undefined;

  return {
    ...(status ? { status } : {}),
    ...(search ?? {}),
    ...(createdAt ? { createdAt } : {}),
  };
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

async function findManyFiltered(
  filter: ContactSubmissionAdminFilter,
  opts: { skip: number; take: number },
): Promise<ContactSubmission[]> {
  return prisma.contactSubmission.findMany({
    where: buildAdminWhere(filter),
    orderBy: { createdAt: "desc" },
    skip: opts.skip,
    take: opts.take,
  });
}

async function countFiltered(
  filter: ContactSubmissionAdminFilter,
): Promise<number> {
  return prisma.contactSubmission.count({
    where: buildAdminWhere(filter),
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

export const contactRepository = {
  create,
  findAll,
  findById,
  updateStatus,
  update,
  delete: deleteById,
  findManyFiltered,
  countFiltered,
  countGroupedByStatus,
};
