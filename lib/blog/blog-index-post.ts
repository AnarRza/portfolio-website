/**
 * @file blog-index-post.ts
 * @description Normalized public blog list card (from legacy API / service mapper).
 */

import type { LegacyBlogPostJson } from "@/lib/mappers/blog-api";

export type BlogIndexPost = {
  id: string;
  title: Record<"az" | "en" | "ru", string>;
  excerpt: Record<"az" | "en" | "ru", string>;
  slug: Record<"az" | "en" | "ru", string>;
  coverImage: string;
  publishedAt: string;
  readTime: number;
  author: string;
  tags: string[];
  featured: boolean;
  viewCount: number;
  category: string;
};

function strTri(v: unknown): Record<"az" | "en" | "ru", string> {
  if (!v || typeof v !== "object" || Array.isArray(v)) {
    return { az: "", en: "", ru: "" };
  }
  const o = v as Record<string, unknown>;
  const s = (k: string) => (typeof o[k] === "string" ? o[k] : "") as string;
  return { az: s("az"), en: s("en"), ru: s("ru") };
}

export function normalizeBlogIndexPost(row: LegacyBlogPostJson): BlogIndexPost {
  const tagsRaw = row.tags;
  const tags = Array.isArray(tagsRaw)
    ? tagsRaw.filter((t): t is string => typeof t === "string")
    : [];
  const slugTri = strTri(row.slug);
  const id =
    typeof row.id === "string" && row.id
      ? row.id
      : slugTri.az || slugTri.en || slugTri.ru || `post-${tags.join("-")}`;
  return {
    id,
    title: strTri(row.title),
    excerpt: strTri(row.excerpt),
    slug: slugTri,
    coverImage: typeof row.coverImage === "string" ? row.coverImage : "",
    publishedAt: typeof row.publishedAt === "string" ? row.publishedAt : "",
    readTime: typeof row.readTime === "number" ? row.readTime : 5,
    author: typeof row.author === "string" ? row.author : "Admin",
    tags,
    featured: row.featured === true,
    viewCount: typeof row.viewCount === "number" ? row.viewCount : 0,
    category: typeof row.category === "string" ? row.category : "",
  };
}
