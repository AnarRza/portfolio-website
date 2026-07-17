// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Isolate all BlogPost + tag reads/writes for services and routes
// ⚡ WHY THIS APPROACH: Prisma delegate calls only; JSON `title` path filter for locale
// 🔄 ALTERNATIVES: Raw SQL everywhere; Prisma in route handlers (rejected: harder to test)
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { BlogPost, Prisma } from "@prisma/client";
import { Prisma as PrismaNamespace } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

const defaultInclude = {
  tags: true,
  seoMeta: true,
} satisfies Prisma.BlogPostInclude;

export type BlogPostWithRelations = Prisma.BlogPostGetPayload<{
  include: typeof defaultInclude;
}>;

export type BlogFindAllOptions = {
  published?: boolean;
  locale?: string;
  tag?: string;
  limit?: number;
  offset?: number;
  /** Exclude one post (e.g. current article from “related” lists). */
  excludeId?: string;
};

function buildWhere(options: BlogFindAllOptions): Prisma.BlogPostWhereInput {
  const { published, locale, tag, excludeId } = options;
  const where: Prisma.BlogPostWhereInput = {};

  if (published !== undefined) {
    where.published = published;
  }

  if (excludeId) {
    where.id = { not: excludeId };
  }

  if (tag) {
    where.tags = { some: { name: tag } };
  }

  if (locale) {
    where.title = {
      path: [locale],
      not: PrismaNamespace.AnyNull,
    };
  }

  return where;
}

async function findAll(
  options: BlogFindAllOptions = {},
): Promise<BlogPostWithRelations[]> {
  const { limit, offset } = options;

  return prisma.blogPost.findMany({
    where: buildWhere(options),
    include: defaultInclude,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
    skip: offset,
  });
}

async function findBySlug(slug: string): Promise<BlogPostWithRelations | null> {
  return prisma.blogPost.findUnique({
    where: { slug },
    include: defaultInclude,
  });
}

async function findById(id: string): Promise<BlogPostWithRelations | null> {
  return prisma.blogPost.findUnique({
    where: { id },
    include: defaultInclude,
  });
}

async function create(data: Prisma.BlogPostCreateInput): Promise<BlogPost> {
  return prisma.blogPost.create({ data });
}

async function update(
  id: string,
  data: Prisma.BlogPostUpdateInput,
): Promise<BlogPost> {
  return prisma.blogPost.update({
    where: { id },
    data,
  });
}

async function deleteById(id: string): Promise<BlogPost> {
  return prisma.$transaction(async (tx) => {
    await tx.seoMeta.deleteMany({ where: { blogPostId: id } });
    return tx.blogPost.delete({ where: { id } });
  });
}

async function incrementViewCount(id: string): Promise<void> {
  await prisma.blogPost.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });
}

async function ensureTagNames(names: string[]): Promise<void> {
  await Promise.all(
    names.map((name) =>
      prisma.tag.upsert({
        where: { name },
        create: { name },
        update: {},
      })
    )
  );
}

export const blogRepository = {
  findAll,
  findBySlug,
  findById,
  create,
  update,
  delete: deleteById,
  incrementViewCount,
  ensureTagNames,
};
