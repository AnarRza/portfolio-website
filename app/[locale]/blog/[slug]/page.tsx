// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Blog article route; metadata merges per-slug SEO (`blog:${slug}`) with post fields.
// ⚡ WHY THIS APPROACH: Parallel fetch post + SEO row; absolute canonicals/OG for crawlers and shares.
// 🔍 SEO IMPACT: Article OG type, locale alternates per slug, optional noindex from admin.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import BlogPostContent, {
  type BlogPostForContent,
  type RelatedPostCard,
} from "@/components/blog/BlogPostContent";
import { getSession } from "@/lib/auth/session";
import { renderBlogBodyHtmlForPublic } from "@/lib/blog/render-blog-body-html";
import {
  parseHeroAuthorFromDoc,
  type HeroAuthorPublic,
} from "@/lib/marketing/hero-author-public";
import { absoluteUrl, getSiteUrl } from "@/lib/seo/site-url";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { blogService } from "@/lib/services/blog.service";
import { configService } from "@/lib/services/config.service";
import { seoService } from "@/lib/services/seo.service";
import { blogPostToLegacyApi } from "@/lib/mappers/blog-api";
import BlogArticleJsonLd from "@/components/seo/BlogArticleJsonLd";

interface BlogPostPageProps {
  params: { locale: string; slug: string };
  searchParams?: { preview?: string | string[] };
}

function previewParamIsTrue(
  preview: string | string[] | undefined,
): boolean {
  const v = Array.isArray(preview) ? preview[0] : preview;
  return v === "true";
}

async function allowDraftListFromSearchParams(
  searchParams: BlogPostPageProps["searchParams"],
): Promise<boolean> {
  if (!previewParamIsTrue(searchParams?.preview)) return false;
  const session = await getSession();
  return (
    !!session?.adminId &&
    (session.role === "admin" || session.role === "editor")
  );
}

type BlogPostFromApi = BlogPostForContent & {
  id?: string;
  published?: boolean;
};

async function getPost(
  slug: string,
  locale: string,
  includeDrafts: boolean,
): Promise<BlogPostFromApi | null | undefined> {
  try {
    const baseUrl = getSiteUrl();
    const init: RequestInit = { cache: "no-store" };
    if (includeDrafts) {
      const cookie = (await headers()).get("cookie");
      if (cookie) {
        init.headers = { cookie };
      }
    }
    const res = await fetch(`${baseUrl}/api/blog/posts`, init);
    if (!res.ok) return null;

    const posts = (await res.json()) as BlogPostFromApi[];
    const loc = pickLocale(locale);
    return posts.find((row) => row.slug[loc] === slug);
  } catch (error) {
    console.error("Failed to fetch post:", error);
    return null;
  }
}

function pickLocale(l: string): "az" | "en" | "ru" {
  return l === "en" || l === "ru" ? l : "az";
}

async function getAuthor(locale: string): Promise<HeroAuthorPublic | null> {
  try {
    const hero = await configService.getHeroDocumentJson();
    if (!hero || Object.keys(hero).length === 0) return null;
    return parseHeroAuthorFromDoc(hero, locale);
  } catch {
    return null;
  }
}

async function getRelatedPosts(
  locale: string,
  postId: string | undefined,
  category: string | undefined,
): Promise<RelatedPostCard[]> {
  if (!postId) return [];
  try {
    const loc = pickLocale(locale);
    const rows = await blogService.getRelatedPublishedPostsByCategory(
      locale,
      postId,
      category ?? "",
      3,
    );
    return rows.map((r) => {
      const legacy = blogPostToLegacyApi(r);
      const legacySlug = legacy.slug as Record<string, string> | undefined;
      return {
        slug: legacySlug?.[loc] ?? r.slug,
        title: (r.title as Record<string, string>)?.[loc] ?? "",
        excerpt: (r.excerpt as Record<string, string>)?.[loc] ?? "",
        coverImage: r.coverImage ?? "",
        publishedAt: (r.publishedAt ?? r.createdAt).toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params: { locale, slug },
  searchParams,
}: BlogPostPageProps): Promise<Metadata> {
  const allowDraftList = await allowDraftListFromSearchParams(searchParams);
  const post = await getPost(slug, locale, allowDraftList);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post was not found.",
    };
  }

  const seo = await seoService.getSeoForPage(`blog:${slug}`, locale);

  const loc = pickLocale(locale);
  const fallbackTitle =
    post.seo?.metaTitle?.[loc] || post.title[loc];
  const fallbackDescription =
    post.seo?.metaDescription?.[loc] || post.excerpt[loc];
  const title = seo.title.trim() ? seo.title : fallbackTitle;
  const description = seo.description.trim()
    ? seo.description
    : fallbackDescription;

  const coverFallback =
    typeof post.coverImage === "string" && post.coverImage.trim()
      ? post.coverImage.trim()
      : "/og-image.jpg";
  const ogImageUrl = resolveOgImageUrl(seo.ogImage, coverFallback);

  return {
    title,
    description,
    keywords: post.seo?.keywords?.join(", "),
    authors: [{ name: post.author }],
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      url: absoluteUrl(`/${locale}/blog/${slug}`),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale,
      alternateLocale: ["az", "en", "ru"].filter((l) => l !== locale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: robotsDirectivesToMetadata(seo.robots),
    alternates: {
      canonical: resolveCanonicalUrl(
        seo.canonical,
        `/${locale}/blog/${slug}`,
      ),
      languages: {
        az: absoluteUrl(`/az/blog/${post.slug.az}`),
        en: absoluteUrl(`/en/blog/${post.slug.en}`),
        ru: absoluteUrl(`/ru/blog/${post.slug.ru}`),
      },
    },
  };
}

export default async function BlogPostPage({
  params: { locale, slug },
  searchParams,
}: BlogPostPageProps) {
  const allowDraftList = await allowDraftListFromSearchParams(searchParams);
  const post = await getPost(slug, locale, allowDraftList);

  if (!post) {
    notFound();
  }

  const [seo, author, relatedPosts] = await Promise.all([
    seoService.getSeoForPage(`blog:${slug}`, locale),
    getAuthor(locale),
    getRelatedPosts(locale, post.id, post.category),
  ]);

  const { html: bodyHtml, toc } = renderBlogBodyHtmlForPublic(
    post.body,
    locale,
  );

  const showPreviewBanner = allowDraftList && post.published === false;

  return (
    <>
      <BlogArticleJsonLd
        locale={locale}
        slug={slug}
        seoJsonLd={seo.jsonLd}
        post={{
          title: post.title,
          excerpt: post.excerpt,
          author: post.author,
          publishedAt: post.publishedAt,
          updatedAt: post.updatedAt,
          coverImage: post.coverImage,
        }}
      />
      {showPreviewBanner ? (
        <div
          role="status"
          className="w-full border-b border-amber-700/30 bg-amber-500 py-3 text-center text-sm font-medium text-amber-950"
        >
          ⚠️ Bu önizləmə rejimidir — dərc olunmayıb
        </div>
      ) : null}
      <BlogPostContent
        post={post}
        locale={locale}
        bodyHtml={bodyHtml}
        toc={toc}
        author={author}
        relatedPosts={relatedPosts}
        shareUrl={absoluteUrl(`/${locale}/blog/${slug}`)}
      />
    </>
  );
}
