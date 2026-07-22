/**
 * @file media.repository.ts
 * @description Prisma persistence for `MediaFile` rows (cursor list, stats, hash lookup, bulk delete).
 *
 * WHY: Keeps SQL/Prisma out of services and routes for easier testing and reuse.
 * HOW: Keyset pagination on `(createdAt, id)` with optional folder/type/search/date filters.
 * ALTERNATIVES: Offset pagination (rejected: large libraries degrade).
 *
 * @dependencies @prisma/client, @/lib/db/prisma
 * @sideEffects Database reads/writes
 */

import { Prisma, type MediaFile, type MediaFolder } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

import type { MediaListQuery } from "@/lib/validations/media.schema";

export type MediaFolderCounts = Record<MediaFolder, number>;

export type MediaStatsRow = {
  totalCount: number;
  totalSize: number;
  thisMonth: number;
  folderCounts: MediaFolderCounts;
};

function mimeTypeFilter(
  type: MediaListQuery["type"],
): Prisma.StringFilter | undefined {
  if (!type) return undefined;
  if (type === "image") {
    return { startsWith: "image/" };
  }
  if (type === "video") {
    return { startsWith: "video/" };
  }
  return { equals: "application/pdf" };
}

function buildWhere(
  q: Pick<
    MediaListQuery,
    "folder" | "type" | "search" | "dateFrom" | "dateTo"
  >,
): Prisma.MediaFileWhereInput {
  const mime = mimeTypeFilter(q.type);
  return {
    ...(q.folder ? { folder: q.folder } : {}),
    ...(mime ? { mimeType: mime } : {}),
    ...(q.search?.trim()
      ? {
          filename: {
            contains: q.search.trim(),
            mode: Prisma.QueryMode.insensitive,
          },
        }
      : {}),
    ...(q.dateFrom || q.dateTo
      ? {
          createdAt: {
            ...(q.dateFrom ? { gte: q.dateFrom } : {}),
            ...(q.dateTo ? { lte: q.dateTo } : {}),
          },
        }
      : {}),
  };
}

function orderBy(
  sortBy: MediaListQuery["sortBy"],
  sortDir: MediaListQuery["sortDir"],
): Prisma.MediaFileOrderByWithRelationInput[] {
  const dir = sortDir;
  if (sortBy === "filename") {
    return [{ filename: dir }, { id: dir }];
  }
  if (sortBy === "size") {
    return [{ size: dir }, { id: dir }];
  }
  return [{ createdAt: dir }, { id: dir }];
}

function cursorClause(
  cur: MediaFile,
  sortBy: MediaListQuery["sortBy"],
  sortDir: MediaListQuery["sortDir"],
): Prisma.MediaFileWhereInput {
  const desc = sortDir === "desc";
  if (sortBy === "filename") {
    return desc
      ? {
          OR: [
            { filename: { lt: cur.filename } },
            { AND: [{ filename: cur.filename }, { id: { lt: cur.id } }] },
          ],
        }
      : {
          OR: [
            { filename: { gt: cur.filename } },
            { AND: [{ filename: cur.filename }, { id: { gt: cur.id } }] },
          ],
        };
  }
  if (sortBy === "size") {
    return desc
      ? {
          OR: [
            { size: { lt: cur.size } },
            { AND: [{ size: cur.size }, { id: { lt: cur.id } }] },
          ],
        }
      : {
          OR: [
            { size: { gt: cur.size } },
            { AND: [{ size: cur.size }, { id: { gt: cur.id } }] },
          ],
        };
  }
  return desc
    ? {
        OR: [
          { createdAt: { lt: cur.createdAt } },
          {
            AND: [{ createdAt: cur.createdAt }, { id: { lt: cur.id } }],
          },
        ],
      }
    : {
        OR: [
          { createdAt: { gt: cur.createdAt } },
          {
            AND: [{ createdAt: cur.createdAt }, { id: { gt: cur.id } }],
          },
        ],
      };
}

async function findMany(
  query: MediaListQuery,
): Promise<{ rows: MediaFile[]; hasMore: boolean }> {
  const limit = query.limit;
  const baseWhere = buildWhere(query);
  let where: Prisma.MediaFileWhereInput = { ...baseWhere };

  if (query.cursor) {
    const cur = await prisma.mediaFile.findUnique({ where: { id: query.cursor } });
    if (cur) {
      where = {
        AND: [baseWhere, cursorClause(cur, query.sortBy, query.sortDir)],
      };
    }
  }

  const rows = await prisma.mediaFile.findMany({
    where,
    orderBy: orderBy(query.sortBy, query.sortDir),
    take: limit + 1,
  });
  const hasMore = rows.length > limit;
  return { rows: hasMore ? rows.slice(0, limit) : rows, hasMore };
}

async function findById(id: string): Promise<MediaFile | null> {
  return prisma.mediaFile.findUnique({ where: { id } });
}

async function findByHash(hash: string): Promise<MediaFile | null> {
  return prisma.mediaFile.findFirst({ where: { hash } });
}

async function create(data: Prisma.MediaFileCreateInput): Promise<MediaFile> {
  return prisma.mediaFile.create({ data });
}

async function update(
  id: string,
  data: Prisma.MediaFileUpdateInput,
): Promise<MediaFile> {
  return prisma.mediaFile.update({ where: { id }, data });
}

async function deleteById(id: string): Promise<MediaFile> {
  return prisma.mediaFile.delete({ where: { id } });
}

async function bulkDelete(ids: string[]): Promise<number> {
  const res = await prisma.mediaFile.deleteMany({ where: { id: { in: ids } } });
  return res.count;
}

async function findByIds(ids: string[]): Promise<MediaFile[]> {
  if (ids.length === 0) return [];
  return prisma.mediaFile.findMany({ where: { id: { in: ids } } });
}

async function getStats(): Promise<MediaStatsRow> {
  const now = new Date();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const rows = await prisma.$queryRaw<
    Array<{
      totalcount: bigint;
      totalsize: bigint | null;
      thismonth: bigint;
      blog: bigint;
      testimonials: bigint;
      case_studies: bigint;
      about: bigint;
      general: bigint;
      trusted_companies: bigint;
    }>
  >`
    SELECT
      COUNT(*) AS totalcount,
      COALESCE(SUM(size), 0) AS totalsize,
      COUNT(*) FILTER (WHERE "createdAt" >= ${startMonth}) AS thismonth,
      COUNT(*) FILTER (WHERE folder = 'BLOG') AS blog,
      COUNT(*) FILTER (WHERE folder = 'TESTIMONIALS') AS testimonials,
      COUNT(*) FILTER (WHERE folder = 'CASE_STUDIES') AS case_studies,
      COUNT(*) FILTER (WHERE folder = 'ABOUT') AS about,
      COUNT(*) FILTER (WHERE folder = 'GENERAL') AS general,
      COUNT(*) FILTER (WHERE folder = 'TRUSTED_COMPANIES') AS trusted_companies
    FROM "MediaFile"
  `;
  const row = rows[0];

  const folderCounts: MediaFolderCounts = {
    BLOG: Number(row?.blog ?? 0),
    TESTIMONIALS: Number(row?.testimonials ?? 0),
    CASE_STUDIES: Number(row?.case_studies ?? 0),
    ABOUT: Number(row?.about ?? 0),
    GENERAL: Number(row?.general ?? 0),
    TRUSTED_COMPANIES: Number(row?.trusted_companies ?? 0),
  };

  return {
    totalCount: Number(row?.totalcount ?? 0),
    totalSize: Number(row?.totalsize ?? 0),
    thisMonth: Number(row?.thismonth ?? 0),
    folderCounts,
  };
}

export const mediaRepository = {
  findMany,
  findById,
  findByHash,
  findByIds,
  create,
  update,
  delete: deleteById,
  bulkDelete,
  getStats,
};
