// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Blog article route; metadata merges per-slug SEO (`blog:${slug}`) with post fields.
// ⚡ WHY THIS APPROACH: Parallel fetch post + SEO row; absolute canonicals/OG for crawlers and shares.
// 🔍 SEO IMPACT: Article OG type, locale alternates per slug, optional noindex from admin.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostContent from "@/components/blog/BlogPostContent";
import { absoluteUrl, getSiteUrl } from "@/lib/seo/site-url";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { seoService } from "@/lib/services/seo.service";
import BlogArticleJsonLd from "@/components/seo/BlogArticleJsonLd";

interface BlogPostPageProps {
  params: { locale: string; slug: string };
}

async function getPost(slug: string, locale: string) {
  try {
    const baseUrl = getSiteUrl();
    const res = await fetch(`${baseUrl}/api/blog/posts`, { cache: 'no-store' });
    if (!res.ok) return null;
    
    const posts = await res.json();
    return posts.find((post: any) => post.slug[locale] === slug);
  } catch (error) {
    console.error('Failed to fetch post:', error);
    return null;
  }
}

export async function generateMetadata({
  params: { locale, slug },
}: BlogPostPageProps): Promise<Metadata> {
  const post = await getPost(slug, locale);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post was not found.",
    };
  }

  const seo = await seoService.getSeoForPage(`blog:${slug}`, locale);

  const fallbackTitle =
    post.seo?.metaTitle?.[locale] || post.title[locale];
  const fallbackDescription =
    post.seo?.metaDescription?.[locale] || post.excerpt[locale];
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
}: BlogPostPageProps) {
  const post = await getPost(slug, locale);

  if (!post) {
    notFound();
  }

  const seo = await seoService.getSeoForPage(`blog:${slug}`, locale);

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
      <BlogPostContent post={post} locale={locale} />
    </>
  );
}
