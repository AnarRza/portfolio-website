import type { Prisma, SeoMeta } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type SeoUpsertPayload = Omit<
  Prisma.SeoMetaUncheckedCreateInput,
  "pageKey" | "id"
>;

async function findByPageKey(pageKey: string): Promise<SeoMeta | null> {
  return prisma.seoMeta.findUnique({ where: { pageKey } });
}

async function upsert(pageKey: string, data: SeoUpsertPayload): Promise<SeoMeta> {
  return prisma.seoMeta.upsert({
    where: { pageKey },
    create: { pageKey, ...data },
    update: data,
  });
}

async function findAll(): Promise<SeoMeta[]> {
  return prisma.seoMeta.findMany({
    orderBy: { pageKey: "asc" },
  });
}

async function upsertForBlogPost(
  blogPostId: string,
  pageKey: string,
  data: SeoUpsertPayload,
): Promise<SeoMeta> {
  return prisma.seoMeta.upsert({
    where: { blogPostId },
    create: {
      pageKey,
      blogPostId,
      title: data.title,
      description: data.description,
      ogImage: data.ogImage,
      canonical: data.canonical,
      robots: data.robots,
      jsonLd: data.jsonLd,
    },
    update: {
      pageKey,
      title: data.title,
      description: data.description,
      ogImage: data.ogImage,
      canonical: data.canonical,
      robots: data.robots,
      jsonLd: data.jsonLd,
    },
  });
}

export const seoRepository = {
  findByPageKey,
  upsert,
  findAll,
  upsertForBlogPost,
};
