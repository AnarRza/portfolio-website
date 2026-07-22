/**
 * @file case-study.repository.ts
 * @description Prisma persistence for `CaseStudy` and nested `CaseStudyMetric` rows.
 *
 * WHY: Keeps SQL/Prisma out of route handlers; supports admin filters and public reads.
 * HOW: Typed where builders, cursor pagination on `(publishedAt, id)`, metrics replace on update.
 * ALTERNATIVES: Single JSON column for metrics (rejected: harder to query/sort).
 *
 * @dependencies @prisma/client, @/lib/db/prisma
 * @sideEffects database reads/writes
 */

import type {
  CaseStudy,
  CaseStudyMetric,
  CaseStudyStatus,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type CaseStudyWithMetrics = CaseStudy & { metrics: CaseStudyMetric[] };

export type CaseStudyAdminFilter = {
  status?: CaseStudyStatus;
  featured?: boolean;
  service?: string;
  industry?: string;
};

export type CaseStudyListSort = {
  field: "createdAt" | "updatedAt" | "sortOrder" | "publishedAt";
  dir: "asc" | "desc";
};

export type CaseStudyPublicFilter = {
  /** Case study must include every listed service (AND). */
  servicesAll?: string[];
  industryContains?: string;
  /** Alias for industry filter (same DB fields). */
  categoryContains?: string;
};

function orderByFromSort(
  sort: CaseStudyListSort,
): Prisma.CaseStudyOrderByWithRelationInput {
  return { [sort.field]: sort.dir };
}

function buildAdminWhere(filter: CaseStudyAdminFilter): Prisma.CaseStudyWhereInput {
  const clauses: Prisma.CaseStudyWhereInput[] = [];
  if (filter.status) clauses.push({ status: filter.status });
  if (filter.featured !== undefined) clauses.push({ featured: filter.featured });
  if (filter.service) clauses.push({ services: { has: filter.service } });
  const ind = filter.industry?.trim();
  if (ind) {
    clauses.push({
      OR: [
        { industryAz: { equals: ind, mode: "insensitive" } },
        { industryEn: { equals: ind, mode: "insensitive" } },
        { industryRu: { equals: ind, mode: "insensitive" } },
      ],
    });
  }
  return clauses.length === 0 ? {} : { AND: clauses };
}

function buildPublishedWhere(
  filter: CaseStudyPublicFilter,
): Prisma.CaseStudyWhereInput {
  const clauses: Prisma.CaseStudyWhereInput[] = [{ status: "PUBLISHED" }];
  if (filter.servicesAll?.length) {
    clauses.push({
      AND: filter.servicesAll.map((s) => ({ services: { has: s } })),
    });
  }
  const cat = filter.categoryContains?.trim() || filter.industryContains?.trim();
  if (cat) {
    clauses.push({
      OR: [
        { industryAz: { contains: cat, mode: "insensitive" } },
        { industryEn: { contains: cat, mode: "insensitive" } },
        { industryRu: { contains: cat, mode: "insensitive" } },
      ],
    });
  }
  return { AND: clauses };
}

async function findMany(
  filter: CaseStudyAdminFilter,
  opts: { skip: number; take: number; sort: CaseStudyListSort },
): Promise<CaseStudyWithMetrics[]> {
  const rows = await prisma.caseStudy.findMany({
    where: buildAdminWhere(filter),
    orderBy: orderByFromSort(opts.sort),
    skip: opts.skip,
    take: opts.take,
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
  return rows as CaseStudyWithMetrics[];
}

async function countMany(filter: CaseStudyAdminFilter): Promise<number> {
  return prisma.caseStudy.count({ where: buildAdminWhere(filter) });
}

async function findById(id: string): Promise<CaseStudyWithMetrics | null> {
  return prisma.caseStudy.findUnique({
    where: { id },
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
}

async function findBySlug(slug: string): Promise<CaseStudyWithMetrics | null> {
  return prisma.caseStudy.findUnique({
    where: { slug },
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
}

async function findPublishedBySlug(
  slug: string,
): Promise<CaseStudyWithMetrics | null> {
  const row = await prisma.caseStudy.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
  return row;
}

async function findPublishedPage(args: {
  filter: CaseStudyPublicFilter;
  take: number;
  cursor?: { publishedAt: Date; id: string } | null;
}): Promise<CaseStudyWithMetrics[]> {
  const { filter, take, cursor } = args;
  const base = buildPublishedWhere(filter);
  const cursorWhere: Prisma.CaseStudyWhereInput | undefined = cursor
    ? {
        OR: [
          { publishedAt: { lt: cursor.publishedAt } },
          {
            AND: [
              { publishedAt: cursor.publishedAt },
              { id: { lt: cursor.id } },
            ],
          },
        ],
      }
    : undefined;
  const where: Prisma.CaseStudyWhereInput = cursorWhere
    ? { AND: [base, cursorWhere] }
    : base;

  const rows = await prisma.caseStudy.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take,
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
  return rows as CaseStudyWithMetrics[];
}

async function findFeaturedForLocale(
  take: number,
): Promise<CaseStudyWithMetrics[]> {
  return prisma.caseStudy.findMany({
    where: { status: "PUBLISHED", featured: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    take,
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
}

async function findRelated(
  id: string,
  industryMatch: string | null,
  limit: number,
): Promise<CaseStudyWithMetrics[]> {
  const base: Prisma.CaseStudyWhereInput = {
    status: "PUBLISHED",
    id: { not: id },
  };
  const where: Prisma.CaseStudyWhereInput = industryMatch
    ? {
        AND: [
          base,
          {
            OR: [
              { industryAz: { equals: industryMatch, mode: "insensitive" } },
              { industryEn: { equals: industryMatch, mode: "insensitive" } },
              { industryRu: { equals: industryMatch, mode: "insensitive" } },
            ],
          },
        ],
      }
    : base;

  const rows = await prisma.caseStudy.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }],
    take: limit,
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
  return rows as CaseStudyWithMetrics[];
}

async function findAdjacentPublished(
  publishedAt: Date,
  id: string,
): Promise<{ older: CaseStudy | null; newer: CaseStudy | null }> {
  const [older, newer] = await Promise.all([
    prisma.caseStudy.findFirst({
      where: {
        status: "PUBLISHED",
        OR: [
          { publishedAt: { lt: publishedAt } },
          {
            AND: [{ publishedAt: publishedAt }, { id: { lt: id } }],
          },
        ],
      },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    }),
    prisma.caseStudy.findFirst({
      where: {
        status: "PUBLISHED",
        OR: [
          { publishedAt: { gt: publishedAt } },
          {
            AND: [{ publishedAt: publishedAt }, { id: { gt: id } }],
          },
        ],
      },
      orderBy: [{ publishedAt: "asc" }, { id: "asc" }],
    }),
  ]);
  return { older, newer };
}

async function create(
  data: Prisma.CaseStudyCreateInput,
): Promise<CaseStudyWithMetrics> {
  return prisma.caseStudy.create({
    data,
    include: { metrics: { orderBy: { sortOrder: "asc" } } },
  });
}

export type CaseStudyMetricCreateWithoutCaseStudyId = Omit<
  Prisma.CaseStudyMetricCreateManyInput,
  "caseStudyId"
>;

async function updateCaseStudyAndMetrics(
  id: string,
  data: Prisma.CaseStudyUpdateInput,
  metrics?: CaseStudyMetricCreateWithoutCaseStudyId[] | null,
): Promise<CaseStudyWithMetrics> {
  return prisma.$transaction(async (tx) => {
    if (metrics !== undefined && metrics !== null) {
      await tx.caseStudyMetric.deleteMany({ where: { caseStudyId: id } });
      if (metrics.length > 0) {
        await tx.caseStudyMetric.createMany({
          data: metrics.map((m, i) => ({
            ...m,
            caseStudyId: id,
            sortOrder: m.sortOrder ?? i,
          })),
        });
      }
    }
    const hasScalarPatch = Object.keys(data).length > 0;
    if (hasScalarPatch) {
      await tx.caseStudy.update({
        where: { id },
        data,
      });
    }
    return tx.caseStudy.findUniqueOrThrow({
      where: { id },
      include: { metrics: { orderBy: { sortOrder: "asc" } } },
    });
  });
}

async function updateStatus(
  id: string,
  status: CaseStudyStatus,
  publishedAt?: Date | null,
): Promise<CaseStudy> {
  return prisma.caseStudy.update({
    where: { id },
    data: {
      status,
      ...(publishedAt !== undefined ? { publishedAt } : {}),
    },
  });
}

async function updateSortOrders(orderedIds: string[]): Promise<void> {
  await prisma.$transaction(
    orderedIds.map((caseId, index) =>
      prisma.caseStudy.update({
        where: { id: caseId },
        data: { sortOrder: index },
      }),
    ),
  );
}

async function deleteById(id: string): Promise<CaseStudy> {
  return prisma.caseStudy.delete({ where: { id } });
}

async function countByStatus(): Promise<{
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
}> {
  const rows = await prisma.$queryRaw<
    Array<{
      total: bigint;
      published: bigint;
      draft: bigint;
      archived: bigint;
      featured: bigint;
    }>
  >`
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'PUBLISHED') AS published,
      COUNT(*) FILTER (WHERE status = 'DRAFT') AS draft,
      COUNT(*) FILTER (WHERE status = 'ARCHIVED') AS archived,
      COUNT(*) FILTER (WHERE status = 'PUBLISHED' AND featured = true) AS featured
    FROM "CaseStudy"
  `;
  const row = rows[0];
  return {
    total: Number(row?.total ?? 0),
    published: Number(row?.published ?? 0),
    draft: Number(row?.draft ?? 0),
    archived: Number(row?.archived ?? 0),
    featured: Number(row?.featured ?? 0),
  };
}

async function slugExists(slug: string, excludeId?: string): Promise<boolean> {
  const row = await prisma.caseStudy.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!row) return false;
  if (excludeId && row.id === excludeId) return false;
  return true;
}

async function getAllServices(): Promise<string[]> {
  const rows = await prisma.caseStudy.findMany({
    select: { services: true },
    where: { status: "PUBLISHED" },
  });
  const set = new Set<string>();
  for (const r of rows) {
    for (const s of r.services) {
      if (s.trim()) set.add(s.trim());
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

async function getAllIndustries(): Promise<string[]> {
  const rows = await prisma.caseStudy.findMany({
    select: { industryAz: true, industryEn: true, industryRu: true },
    where: { status: "PUBLISHED" },
  });
  const set = new Set<string>();
  for (const r of rows) {
    if (r.industryAz?.trim()) set.add(r.industryAz.trim());
    if (r.industryEn?.trim()) set.add(r.industryEn.trim());
    if (r.industryRu?.trim()) set.add(r.industryRu.trim());
  }
  return [...set].sort((a, b) => a.localeCompare(b));
}

async function publishedSlugs(): Promise<string[]> {
  const rows = await prisma.caseStudy.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

export const caseStudyRepository = {
  findMany,
  countMany,
  findById,
  findBySlug,
  findPublishedBySlug,
  findPublishedPage,
  findFeaturedForLocale,
  findRelated,
  findAdjacentPublished,
  create,
  updateCaseStudyAndMetrics,
  updateStatus,
  updateSortOrders,
  delete: deleteById,
  countByStatus,
  slugExists,
  getAllServices,
  getAllIndustries,
  publishedSlugs,
};
