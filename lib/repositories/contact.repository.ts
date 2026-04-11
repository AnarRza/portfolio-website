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

export const contactRepository = {
  create,
  findAll,
  findById,
  updateStatus,
  update,
  delete: deleteById,
};
