// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Article schema for blog posts (`datePublished`, `author`, headline) + optional admin `jsonLd`.
// ⚡ WHY THIS APPROACH: Sync server child — receives serialized post from page (no extra fetch).
// 🔍 SEO IMPACT: Article rich-result eligibility; aligns `mainEntityOfPage` with canonical article URL.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { mergeSchemaOrgGraph } from "@/lib/seo/json-ld";
import { absoluteUrl } from "@/lib/seo/site-url";
import { resolveOgImageUrl } from "@/lib/seo/metadata-utils";

export type BlogArticleJsonLdPost = {
  title: Record<string, string>;
  excerpt: Record<string, string>;
  author: string;
  publishedAt: string;
  updatedAt: string;
  coverImage?: string;
};

export default function BlogArticleJsonLd({
  locale,
  slug,
  post,
  seoJsonLd,
}: {
  locale: string;
  slug: string;
  post: BlogArticleJsonLdPost;
  seoJsonLd: unknown;
}) {
  const pageUrl = absoluteUrl(`/${locale}/blog/${slug}`);
  const headline =
    post.title[locale] || post.title.en || post.title.az || "Article";
  const description =
    post.excerpt[locale] || post.excerpt.en || post.excerpt.az || "";

  const cover =
    typeof post.coverImage === "string" && post.coverImage.trim()
      ? post.coverImage.trim()
      : "/og-image.jpg";
  const imageUrl = resolveOgImageUrl(cover, "/og-image.jpg");

  const article: Record<string, unknown> = {
    "@type": "Article",
    "@id": `${pageUrl}#article`,
    headline,
    description,
    author: {
      "@type": "Person",
      name: post.author || "Author",
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    image: [imageUrl],
  };

  const payload = mergeSchemaOrgGraph([article], seoJsonLd);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
