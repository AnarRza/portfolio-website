/**
 * @file testimonial.repository.ts
 * @description Prisma-only persistence for `Testimonial` rows (localized CRM + public moderation).
 *
 * WHY: Keeps SQL/Prisma out of route handlers; services own business rules and audits.
 * HOW: Typed filters + pagination for admin; ordered reads for public/featured surfaces.
 * ALTERNATIVES: Raw SQL aggregations (rejected: Prisma covers counts + filters at this scale).
 *
 * @dependencies @prisma/client, @/lib/db/prisma
 * @sideEffects database reads/writes
 */

import type { Prisma, Testimonial, TestimonialStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type TestimonialAdminFilter = {
  status?: TestimonialStatus;
  featured?: boolean;
};

export type TestimonialListSort = {
  field: "createdAt" | "rating" | "status" | "sortOrder";
  dir: "asc" | "desc";
};

function orderByFromSort(
  sort: TestimonialListSort,
): Prisma.TestimonialOrderByWithRelationInput {
  return { [sort.field]: sort.dir };
}

function buildAdminWhere(filter: TestimonialAdminFilter): Prisma.TestimonialWhereInput {
  const clauses: Prisma.TestimonialWhereInput[] = [];
  if (filter.status) clauses.push({ status: filter.status });
  if (filter.featured !== undefined) clauses.push({ featured: filter.featured });
  return clauses.length === 0 ? {} : { AND: clauses };
}

async function findManyForAdmin(
  filter: TestimonialAdminFilter,
  opts: { skip: number; take: number; sort: TestimonialListSort },
): Promise<Testimonial[]> {
  return prisma.testimonial.findMany({
    where: buildAdminWhere(filter),
    orderBy: orderByFromSort(opts.sort),
    skip: opts.skip,
    take: opts.take,
  });
}

async function countForAdmin(filter: TestimonialAdminFilter): Promise<number> {
  return prisma.testimonial.count({ where: buildAdminWhere(filter) });
}

async function findApprovedOrdered(): Promise<Testimonial[]> {
  return prisma.testimonial.findMany({
    where: { status: "APPROVED" },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

async function findFeaturedApproved(): Promise<Testimonial[]> {
  return prisma.testimonial.findMany({
    where: { status: "APPROVED", featured: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

async function findById(id: string): Promise<Testimonial | null> {
  return prisma.testimonial.findUnique({ where: { id } });
}

async function create(
  data: Prisma.TestimonialCreateInput,
): Promise<Testimonial> {
  return prisma.testimonial.create({ data });
}

async function update(
  id: string,
  data: Prisma.TestimonialUpdateInput,
): Promise<Testimonial> {
  return prisma.testimonial.update({ where: { id }, data });
}

async function deleteById(id: string): Promise<Testimonial> {
  return prisma.testimonial.delete({ where: { id } });
}

async function countByStatusBuckets(): Promise<{
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  featured: number;
}> {
  const rows = await prisma.$queryRaw<
    Array<{
      total: bigint;
      pending: bigint;
      approved: bigint;
      rejected: bigint;
      featured: bigint;
    }>
  >`
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'PENDING') AS pending,
      COUNT(*) FILTER (WHERE status = 'APPROVED') AS approved,
      COUNT(*) FILTER (WHERE status = 'REJECTED') AS rejected,
      COUNT(*) FILTER (WHERE status = 'APPROVED' AND featured = true) AS featured
    FROM "Testimonial"
  `;
  const row = rows[0];
  return {
    total: Number(row?.total ?? 0),
    pending: Number(row?.pending ?? 0),
    approved: Number(row?.approved ?? 0),
    rejected: Number(row?.rejected ?? 0),
    featured: Number(row?.featured ?? 0),
  };
}

async function updateSortOrders(orderedIds: string[]): Promise<void> {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.testimonial.update({
        where: { id },
        data: { sortOrder: index },
      }),
    ),
  );
}

async function findApprovedByIds(ids: string[]): Promise<Testimonial[]> {
  return prisma.testimonial.findMany({
    where: { id: { in: ids }, status: "APPROVED" },
  });
}

export const testimonialRepository = {
  findManyForAdmin,
  countForAdmin,
  findApprovedOrdered,
  findFeaturedApproved,
  findById,
  create,
  update,
  delete: deleteById,
  countByStatusBuckets,
  updateSortOrders,
  findApprovedByIds,
};
