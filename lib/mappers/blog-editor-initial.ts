// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Map Prisma `BlogPost` (+ SEO) → props for admin TipTap editor (per-locale JSON docs).
// ⚡ WHY THIS APPROACH: Keeps App Router pages thin; string legacy bodies become single-paragraph TipTap docs.
// 🔄 ALTERNATIVES: Fetch JSON in client from a dedicated GET /api/admin/blog/:id (rejected: extra round-trip for STEP 3).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { JSONContent } from "@tiptap/core";

import type { BlogPostWithRelations } from "@/lib/repositories/blog.repository";

export type LocalizedStrings = { az: string; en: string; ru: string };

export type LocalizedTipTapDocs = { az: JSONContent; en: JSONContent; ru: JSONContent };

export type BlogEditorInitialPayload = {
  id: string;
  slug: string;
  title: LocalizedStrings;
  excerpt: LocalizedStrings;
  content: LocalizedTipTapDocs;
  coverImage: string;
  published: boolean;
  publishedAt: string | null;
  /** When `!published` but `publishedAt` is in the future — editor shows planlaşdırılmış. */
  scheduledAtInput: string;
  tags: string[];
  seoMetaTitle: LocalizedStrings;
  seoMetaDescription: LocalizedStrings;
  author: string;
  category: string;
  featured: boolean;
  readingTime: number | null;
};

const EMPTY_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function asRecord(v: unknown): Record<string, unknown> | null {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;
}

function normalizeDoc(value: unknown): JSONContent {
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (value as JSONContent).type === "doc"
  ) {
    return value as JSONContent;
  }
  if (typeof value === "string") {
    return {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: value ? [{ type: "text", text: value }] : [],
        },
      ],
    };
  }
  return EMPTY_DOC;
}

function localizedDocsFromJson(raw: unknown): LocalizedTipTapDocs {
  const base: LocalizedTipTapDocs = {
    az: EMPTY_DOC,
    en: EMPTY_DOC,
    ru: EMPTY_DOC,
  };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return base;
  }
  if ((raw as JSONContent).type === "doc") {
    const d = normalizeDoc(raw);
    return { az: d, en: d, ru: d };
  }
  const o = raw as Record<string, unknown>;
  for (const k of ["az", "en", "ru"] as const) {
    if (k in o) base[k] = normalizeDoc(o[k]);
  }
  return base;
}

function localizedStringsFromJson(raw: unknown): LocalizedStrings {
  const o = asRecord(raw) ?? {};
  const pick = (key: string) =>
    typeof o[key] === "string" ? (o[key] as string) : "";
  return {
    az: pick("az"),
    en: pick("en"),
    ru: pick("ru"),
  };
}

function toDatetimeLocalValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function blogExtrasFromSeo(post: BlogPostWithRelations): {
  author: string;
  category: string;
  featured: boolean;
} {
  const sm = post.seoMeta;
  const jsonLd = asRecord(sm?.jsonLd);
  const blogExtra = asRecord(jsonLd?._blog);
  return {
    author: typeof blogExtra?.author === "string" ? blogExtra.author : "Admin",
    category:
      typeof blogExtra?.category === "string" ? blogExtra.category : "Technology",
    featured:
      typeof blogExtra?.featured === "boolean"
        ? blogExtra.featured
        : post.published,
  };
}

export function buildBlogEditorInitialPayload(
  post: BlogPostWithRelations,
): BlogEditorInitialPayload {
  const extras = blogExtrasFromSeo(post);
  const sm = post.seoMeta;
  const now = Date.now();
  const pa = post.publishedAt;
  const scheduledAtInput =
    !post.published && pa && pa.getTime() > now ? toDatetimeLocalValue(pa) : "";

  return {
    id: post.id,
    slug: post.slug,
    title: localizedStringsFromJson(post.title),
    excerpt: localizedStringsFromJson(post.excerpt),
    content: localizedDocsFromJson(post.content),
    coverImage: post.coverImage ?? "",
    published: post.published,
    publishedAt: post.publishedAt
      ? post.publishedAt.toISOString()
      : null,
    scheduledAtInput,
    tags: post.tags.map((t) => t.name),
    seoMetaTitle: localizedStringsFromJson(sm?.title),
    seoMetaDescription: localizedStringsFromJson(sm?.description),
    author: extras.author,
    category: extras.category,
    featured: extras.featured,
    readingTime: post.readingTime,
  };
}
