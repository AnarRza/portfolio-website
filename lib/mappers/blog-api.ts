// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Bridge Prisma BlogPost ↔ legacy admin/public JSON shape
// ⚡ WHY THIS APPROACH: Keeps API routes thin; single place for field renames (body ↔ content)
// 🔄 ALTERNATIVES: Change every React consumer (rejected: large refactor)
// 🗄️ DATA FLOW: DB row → mapper → JSON; admin JSON → mapper → Prisma input
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Prisma } from "@prisma/client";

import type { BlogPostWithRelations } from "@/lib/repositories/blog.repository";
import type { SeoUpsertPayload } from "@/lib/repositories/seo.repository";

export type LegacyBlogPostJson = Record<string, unknown>;

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;
}

export function pickCanonicalSlug(slug: unknown): string {
  if (typeof slug === "string" && slug.trim()) return slug.trim();
  const o = asRecord(slug);
  if (!o) return "";
  const v = (o.en ?? o.az ?? o.ru) as unknown;
  return typeof v === "string" ? v.trim() : "";
}

export function slugifyFromLocalizedTitle(title: unknown): string {
  const o = asRecord(title);
  const raw =
    typeof title === "string"
      ? title
      : o
        ? String((o.az ?? o.en ?? o.ru ?? "") as string).trim()
        : "";
  const t = raw.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const s = t
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return s || "meqale";
}

export function resolveAdminBlogSlug(body: Record<string, unknown>): string {
  const fromField = pickCanonicalSlug(body.slug);
  if (fromField) return fromField;
  return slugifyFromLocalizedTitle(body.title);
}

export function blogPostToLegacyApi(post: BlogPostWithRelations): LegacyBlogPostJson {
  const sm = post.seoMeta;
  const jsonLd = asRecord(sm?.jsonLd);
  const blogExtra = asRecord(jsonLd?._blog);

  const metaTitle = (sm?.title as Record<string, string> | undefined) ?? {
    az: "",
    en: "",
    ru: "",
  };
  const metaDescription = (sm?.description as Record<string, string> | undefined) ?? {
    az: "",
    en: "",
    ru: "",
  };
  const keywords = Array.isArray(jsonLd?.keywords)
    ? (jsonLd!.keywords as unknown[]).filter((k): k is string => typeof k === "string")
    : [];

  const author =
    typeof blogExtra?.author === "string" ? blogExtra.author : "Admin";
  const category =
    typeof blogExtra?.category === "string" ? blogExtra.category : "Technology";
  const featured =
    typeof blogExtra?.featured === "boolean" ? blogExtra.featured : post.published;

  return {
    id: post.id,
    slug: { az: post.slug, en: post.slug, ru: post.slug },
    title: post.title,
    excerpt: post.excerpt,
    body: post.content,
    coverImage: post.coverImage ?? "",
    published: post.published,
    publishedAt: (post.publishedAt ?? post.createdAt).toISOString(),
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    readTime: post.readingTime ?? 5,
    viewCount: post.viewCount,
    author,
    category,
    tags: post.tags.map((t) => t.name),
    featured,
    seo: {
      metaTitle,
      metaDescription,
      keywords,
    },
  };
}

export type ParsedLegacyBlogWrite = {
  slug: string;
  title: Prisma.InputJsonValue;
  excerpt: Prisma.InputJsonValue;
  content: Prisma.InputJsonValue;
  coverImage: string | null;
  published: boolean;
  publishedAt: Date | null;
  readingTime: number | null;
  tagNames: string[];
};

export function parseLegacyBlogWrite(
  body: Record<string, unknown>,
): ParsedLegacyBlogWrite | null {
  const slug = resolveAdminBlogSlug(body);
  if (!slug) return null;

  const title = body.title;
  const excerpt = body.excerpt;
  const content = body.body ?? body.content;
  if (!title || !excerpt || !content) return null;

  const published =
    typeof body.published === "boolean" ? body.published : true;

  const publishedAtRaw = body.publishedAt;
  const publishedAtParsed =
    typeof publishedAtRaw === "string" && publishedAtRaw
      ? new Date(publishedAtRaw)
      : null;
  const scheduledAtRaw = body.scheduledAt;
  const scheduledAtParsed =
    typeof scheduledAtRaw === "string" && scheduledAtRaw
      ? new Date(scheduledAtRaw)
      : null;
  const readingTime =
    typeof body.readTime === "number"
      ? body.readTime
      : typeof body.readingTime === "number"
        ? body.readingTime
        : null;

  const coverImage =
    typeof body.coverImage === "string" && body.coverImage.length > 0
      ? body.coverImage
      : null;

  const tagNames = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === "string" && t.length > 0)
    : [];

  let publishedAt: Date | null = null;
  if (published) {
    publishedAt =
      publishedAtParsed && !Number.isNaN(publishedAtParsed.getTime())
        ? publishedAtParsed
        : new Date();
  } else if (
    scheduledAtParsed &&
    !Number.isNaN(scheduledAtParsed.getTime())
  ) {
    publishedAt = scheduledAtParsed;
  }

  return {
    slug,
    title: title as Prisma.InputJsonValue,
    excerpt: excerpt as Prisma.InputJsonValue,
    content: content as Prisma.InputJsonValue,
    coverImage,
    published,
    publishedAt,
    readingTime,
    tagNames,
  };
}

export function buildBlogSeoUpsertPayload(
  body: Record<string, unknown>,
): SeoUpsertPayload {
  const seo = asRecord(body.seo);
  const metaTitle = seo?.metaTitle;
  const metaDescription = seo?.metaDescription;
  const keywords = seo?.keywords;

  const jsonLd = {
    keywords: Array.isArray(keywords)
      ? keywords.filter((k): k is string => typeof k === "string")
      : [],
    _blog: {
      author: body.author,
      category: body.category,
      featured: body.featured,
    },
  } as Prisma.InputJsonValue;

  return {
    title: (metaTitle as Prisma.InputJsonValue) ?? undefined,
    description: (metaDescription as Prisma.InputJsonValue) ?? undefined,
    jsonLd,
  };
}
