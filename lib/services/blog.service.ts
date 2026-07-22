// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Blog use-cases — publish rules, view counts, audit on mutations
// ⚡ WHY THIS APPROACH: Orchestrate repository + SEO sidecar + logAction; no Prisma in routes
// 🔄 ALTERNATIVES: Fat controllers; GraphQL resolvers with inline DB (rejected)
// 🗄️ DATA FLOW: Route → Service → Repository → DB
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { BlogPost, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import {
  blogPostToLegacyApi,
  buildBlogSeoUpsertPayload,
  parseLegacyBlogWrite,
} from "@/lib/mappers/blog-api";
import {
  blogRepository,
  type BlogFindAllOptions,
  type BlogPostWithRelations,
} from "@/lib/repositories/blog.repository";
import { seoRepository } from "@/lib/repositories/seo.repository";
import { webhookService } from "@/lib/services/webhook.service";

export class DuplicateSlugError extends Error {
  constructor(public readonly slug: string) {
    super(`Slug already exists: ${slug}`);
    this.name = "DuplicateSlugError";
  }
}

function revalidateBlogSurfaces(slug?: string): void {
  for (const loc of ["az", "en", "ru"] as const) {
    revalidatePath(`/${loc}/admin/blog`);
    revalidatePath(`/${loc}/blog`);
    if (slug) revalidatePath(`/${loc}/blog/${slug}`);
    revalidatePath(`/${loc}`);
  }
}

async function getPublishedPosts(
  locale: string | undefined,
  options: Omit<BlogFindAllOptions, "published"> = {},
): Promise<BlogPostWithRelations[]> {
  return blogRepository.findAll({
    ...options,
    published: true,
    ...(locale ? { locale } : {}),
  });
}

async function listPostsForApiResponse(
  includeDrafts: boolean,
): Promise<ReturnType<typeof blogPostToLegacyApi>[]> {
  const rows = await blogRepository.findAll(
    includeDrafts ? {} : { published: true },
  );
  return rows.map(blogPostToLegacyApi);
}

function hasLocaleTitle(title: unknown, locale: string): boolean {
  return (
    typeof title === "object" &&
    title !== null &&
    !Array.isArray(title) &&
    locale in (title as Record<string, unknown>)
  );
}

async function getPostBySlug(
  slug: string,
  locale?: string,
): Promise<BlogPostWithRelations | null> {
  const cleanSlug = slug.replace(/^\/+/, "");
  let post = await blogRepository.findBySlug(cleanSlug);
  if (!post && cleanSlug !== slug) {
    post = await blogRepository.findBySlug(slug);
  }
  if (!post) {
    post = await blogRepository.findBySlug("/" + cleanSlug);
  }
  if (!post || !post.published) return null;
  if (locale && !hasLocaleTitle(post.title, locale)) return null;

  void blogRepository.incrementViewCount(post.id).catch(() => {});

  return post;
}

/**
 * @description Resolves a post by canonical slug for staff preview (`?preview=true`) — includes drafts; no view increment.
 */
async function getPostBySlugForPreview(
  slug: string,
  locale: string,
): Promise<BlogPostWithRelations | null> {
  const cleanSlug = slug.replace(/^\/+/, "");
  let post = await blogRepository.findBySlug(cleanSlug);
  if (!post && cleanSlug !== slug) {
    post = await blogRepository.findBySlug(slug);
  }
  if (!post) {
    post = await blogRepository.findBySlug("/" + cleanSlug);
  }
  if (!post) return null;
  if (!hasLocaleTitle(post.title, locale)) return null;
  return post;
}

async function getRelatedPublishedPosts(
  locale: string,
  excludePostId: string,
  tagNames: string[],
  limit = 3,
): Promise<BlogPostWithRelations[]> {
  const uniqueTags = [...new Set(tagNames.map((t) => t.trim()).filter(Boolean))];
  for (const tag of uniqueTags) {
    const found = await blogRepository.findAll({
      published: true,
      locale,
      tag,
      limit: limit + 5,
      excludeId: excludePostId,
    });
    if (found.length > 0) {
      return found.slice(0, limit);
    }
  }
  return blogRepository.findAll({
    published: true,
    locale,
    limit,
    excludeId: excludePostId,
  });
}

/**
 * @description Up to `limit` published peers in the same legacy `category` (from SEO jsonLd); falls back to recent posts in locale.
 */
async function getRelatedPublishedPostsByCategory(
  locale: string,
  excludePostId: string,
  category: string,
  limit = 3,
): Promise<BlogPostWithRelations[]> {
  const trimmed = category.trim();
  const pool = await blogRepository.findAll({
    published: true,
    locale,
    limit: 120,
    excludeId: excludePostId,
  });
  if (trimmed) {
    const matched: BlogPostWithRelations[] = [];
    for (const row of pool) {
      const legacy = blogPostToLegacyApi(row);
      const rowCat =
        typeof legacy.category === "string" ? legacy.category : "";
      if (rowCat === trimmed) {
        matched.push(row);
        if (matched.length >= limit) return matched;
      }
    }
    if (matched.length > 0) return matched;
  }
  return blogRepository.findAll({
    published: true,
    locale,
    limit,
    excludeId: excludePostId,
  });
}

/**
 * @description Validates + persists a new `BlogPost` from admin JSON (slug from field or generated from title).
 */
async function createPost(
  body: Record<string, unknown>,
  adminId: string,
  ip?: string,
): Promise<BlogPostWithRelations> {
  const parsed = parseLegacyBlogWrite(body);
  if (!parsed) {
    throw new Error("Invalid blog payload");
  }

  const dup = await blogRepository.findBySlug(parsed.slug);
  if (dup) {
    throw new DuplicateSlugError(parsed.slug);
  }

  await blogRepository.ensureTagNames(parsed.tagNames);

  const created = await blogRepository.create({
    slug: parsed.slug,
    title: parsed.title,
    content: parsed.content,
    excerpt: parsed.excerpt,
    coverImage: parsed.coverImage,
    published: parsed.published,
    publishedAt: parsed.publishedAt,
    readingTime: parsed.readingTime,
    tags: {
      connect: parsed.tagNames.map((name) => ({ name })),
    },
  });

  const seoPayload = buildBlogSeoUpsertPayload(body);
  await seoRepository.upsertForBlogPost(
    created.id,
    `blog:${created.slug}`,
    seoPayload,
  );

  logAction(
    adminId,
    AuditAction.BLOG_CREATE,
    created.id,
    undefined,
    { slug: created.slug },
    ip,
  );

  if (parsed.published) {
    const titleRec = created.title as Record<string, string> | null;
    void webhookService.sendWebhook("blog.published", {
      slug: created.slug,
      title: titleRec?.az ?? created.slug,
    });
  }

  const full = await blogRepository.findById(created.id);
  if (!full) {
    throw new Error("Failed to load created post");
  }
  revalidateBlogSurfaces(created.slug);
  return full;
}

/**
 * @description Full admin update — Prisma row + SEO sidecar + `blog.update` audit (matches legacy `PUT` shape).
 */
async function updatePost(
  id: string,
  body: Record<string, unknown>,
  adminId: string,
  ip?: string,
): Promise<BlogPostWithRelations> {
  const merged = { ...body, id };
  const parsed = parseLegacyBlogWrite(merged);
  if (!parsed) {
    throw new Error("Invalid blog payload");
  }

  const existing = await blogRepository.findById(id);
  if (!existing) {
    throw new Error("NOT_FOUND");
  }

  const slugChanged =
    parsed.slug !== existing.slug
      ? await blogRepository.findBySlug(parsed.slug)
      : null;
  if (slugChanged && slugChanged.id !== id) {
    throw new DuplicateSlugError(parsed.slug);
  }

  await blogRepository.ensureTagNames(parsed.tagNames);

  await blogRepository.update(id, {
    slug: parsed.slug,
    title: parsed.title,
    content: parsed.content,
    excerpt: parsed.excerpt,
    coverImage: parsed.coverImage,
    published: parsed.published,
    publishedAt: parsed.publishedAt,
    readingTime: parsed.readingTime,
    viewCount: existing.viewCount,
    tags: { set: parsed.tagNames.map((name) => ({ name })) },
  });

  const seoPayload = buildBlogSeoUpsertPayload(merged);
  await seoRepository.upsertForBlogPost(
    id,
    `blog:${parsed.slug}`,
    seoPayload,
  );

  logAction(
    adminId,
    AuditAction.BLOG_UPDATE,
    id,
    { slug: existing.slug, published: existing.published },
    { slug: parsed.slug, published: parsed.published },
    ip,
  );

  if (!existing.published && parsed.published) {
    const titleRec = parsed.title as Record<string, string> | null;
    void webhookService.sendWebhook("blog.published", {
      slug: parsed.slug,
      title: titleRec?.az ?? parsed.slug,
    });
  }

  const full = await blogRepository.findById(id);
  if (!full) {
    throw new Error("NOT_FOUND");
  }
  revalidateBlogSurfaces(parsed.slug);
  return full;
}

async function deletePost(
  id: string,
  adminId: string,
  ip?: string,
): Promise<BlogPost> {
  const before = await blogRepository.findById(id);
  const removed = await blogRepository.delete(id);
  logAction(
    adminId,
    AuditAction.BLOG_DELETE,
    id,
    before ? { slug: before.slug } : undefined,
    undefined,
    ip,
  );
  revalidateBlogSurfaces(before?.slug);
  return removed;
}

async function upsertPostFromAdminBody(
  body: Record<string, unknown>,
  adminId: string,
  isNew: boolean,
  ip?: string,
): Promise<BlogPostWithRelations> {
  if (isNew) {
    return createPost(body, adminId, ip);
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) {
    throw new Error("Missing post id");
  }
  return updatePost(id, body, adminId, ip);
}

async function bulkSetPublished(
  ids: string[],
  published: boolean,
  adminId: string,
  ip?: string,
): Promise<void> {
  const unique = [...new Set(ids)].filter(Boolean);
  for (const id of unique) {
    const before = await blogRepository.findById(id);
    if (!before) continue;
    await blogRepository.update(id, {
      published,
      publishedAt: published ? new Date() : null,
    });
    logAction(
      adminId,
      AuditAction.BLOG_UPDATE,
      id,
      { slug: before.slug, published: before.published },
      { slug: before.slug, published },
      ip,
    );
  }
  revalidateBlogSurfaces();
}

async function bulkDelete(
  ids: string[],
  adminId: string,
  ip?: string,
): Promise<void> {
  for (const id of [...new Set(ids)].filter(Boolean)) {
    const exists = await blogRepository.findById(id);
    if (!exists) continue;
    await deletePost(id, adminId, ip);
  }
}

export type AdminBlogListQuery = {
  page: number;
  limit: number;
  status: "all" | "published" | "draft" | "scheduled";
  search: string;
};

async function listAdminBlogPosts(q: AdminBlogListQuery): Promise<{
  posts: ReturnType<typeof blogPostToLegacyApi>[];
  total: number;
  page: number;
  limit: number;
  stats: {
    total: number;
    published: number;
    drafts: number;
    views: number;
  };
}> {
  const rows = await blogRepository.findAll({});
  const legacy = rows.map(blogPostToLegacyApi);
  const stats = {
    total: legacy.length,
    published: legacy.filter((p) => p.published === true).length,
    drafts: legacy.filter((p) => p.published !== true).length,
    views: legacy.reduce(
      (sum, p) => sum + (typeof p.viewCount === "number" ? p.viewCount : 0),
      0,
    ),
  };
  const now = Date.now();
  const searchLower = q.search.trim().toLowerCase();

  const filtered = legacy.filter((p) => {
    const published = p.published === true;
    const paStr = typeof p.publishedAt === "string" ? p.publishedAt : "";
    const pa = paStr ? new Date(paStr).getTime() : 0;
    if (q.status === "published" && !published) return false;
    if (q.status === "scheduled" && (published || !(pa > now))) return false;
    if (q.status === "draft") {
      if (published) return false;
      if (pa > now) return false;
    }
    if (!searchLower) return true;
    const blob = `${JSON.stringify(p.title)} ${JSON.stringify(p.excerpt)}`.toLowerCase();
    return blob.includes(searchLower);
  });

  const total = filtered.length;
  const start = (q.page - 1) * q.limit;
  const posts = filtered.slice(start, start + q.limit);
  return { posts, total, page: q.page, limit: q.limit, stats };
}

async function autoSaveDraft(
  id: string,
  body: Record<string, unknown>,
  adminId: string,
  ip?: string,
): Promise<{ savedAt: string }> {
  const existing = await blogRepository.findById(id);
  if (!existing) {
    throw new Error("NOT_FOUND");
  }
  const data: Prisma.BlogPostUpdateInput = {};
  if (body.title !== undefined) {
    data.title = body.title as Prisma.InputJsonValue;
  }
  if (body.excerpt !== undefined) {
    data.excerpt = body.excerpt as Prisma.InputJsonValue;
  }
  const content = body.body ?? body.content;
  if (content !== undefined) {
    data.content = content as Prisma.InputJsonValue;
  }
  if (typeof body.coverImage === "string") {
    data.coverImage = body.coverImage.length ? body.coverImage : null;
  }
  if (Object.keys(data).length > 0) {
    await blogRepository.update(id, data);
  }
  logAction(
    adminId,
    AuditAction.BLOG_UPDATE,
    id,
    { autosave: true },
    { autosave: true },
    ip,
  );
  return { savedAt: new Date().toISOString() };
}

async function togglePublishPost(
  id: string,
  adminId: string,
  ip?: string,
): Promise<BlogPostWithRelations> {
  const post = await blogRepository.findById(id);
  if (!post) {
    throw new Error("NOT_FOUND");
  }
  const nextPublished = !post.published;
  await blogRepository.update(id, {
    published: nextPublished,
    publishedAt: nextPublished ? new Date() : null,
  });
  logAction(
    adminId,
    AuditAction.BLOG_UPDATE,
    id,
    { slug: post.slug, published: post.published },
    { slug: post.slug, published: nextPublished },
    ip,
  );
  const full = await blogRepository.findById(id);
  if (!full) {
    throw new Error("NOT_FOUND");
  }
  revalidateBlogSurfaces(post.slug);
  return full;
}

export const blogService = {
  getPublishedPosts,
  getPostBySlug,
  getPostBySlugForPreview,
  getRelatedPublishedPosts,
  getRelatedPublishedPostsByCategory,
  createPost,
  updatePost,
  deletePost,
  listPostsForApiResponse,
  upsertPostFromAdminBody,
  bulkSetPublished,
  bulkDelete,
  listAdminBlogPosts,
  autoSaveDraft,
  togglePublish: togglePublishPost,
  togglePublishPost,
};
