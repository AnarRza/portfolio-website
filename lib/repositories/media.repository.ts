// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Encapsulate MediaFile records (upload metadata + public URL)
// ⚡ WHY THIS APPROACH: Simple Prisma CRUD with stable ordering for admin grids
// 🔄 ALTERNATIVES: Object storage SDK only, no DB row (rejected: need listing + audit)
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { MediaFile, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

async function create(data: Prisma.MediaFileCreateInput): Promise<MediaFile> {
  return prisma.mediaFile.create({ data });
}

async function findAll(
  limit?: number,
  offset?: number,
): Promise<MediaFile[]> {
  return prisma.mediaFile.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: offset,
  });
}

async function deleteById(id: string): Promise<MediaFile> {
  return prisma.mediaFile.delete({ where: { id } });
}

export const mediaRepository = {
  create,
  findAll,
  delete: deleteById,
};
