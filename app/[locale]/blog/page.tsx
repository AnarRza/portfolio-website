import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { BlogIndexClient } from "@/components/public/blog/BlogIndexClient";
import type { LegacyBlogPostJson } from "@/lib/mappers/blog-api";
import { normalizeBlogIndexPost } from "@/lib/blog/blog-index-post";
import { getBlogPageSettings } from "@/lib/blog/blog-page-settings.server";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { absoluteUrl } from "@/lib/seo/site-url";
import { blogService } from "@/lib/services/blog.service";
import { seoService } from "@/lib/services/seo.service";

export const dynamic = "force-dynamic";

interface BlogPageProps {
  params: { locale: string };
}

export async function generateMetadata({
  params: { locale },
}: BlogPageProps): Promise<Metadata> {
  const [seo, t] = await Promise.all([
    seoService.getSeoForPage("blog", locale),
    getTranslations({ locale, namespace: "blog" }),
  ]);

  const defaultTitle = t("title");
  const defaultDescription = t("description");
  const title = seo.title.trim() ? seo.title : defaultTitle;
  const description = seo.description.trim() ? seo.description : defaultDescription;
  const ogImageUrl = resolveOgImageUrl(seo.ogImage, "/og-image.jpg");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: locale === "az" ? "az_AZ" : locale === "ru" ? "ru_RU" : "en_US",
      alternateLocale: ["az", "en", "ru"].filter((l) => l !== locale),
      url: absoluteUrl(`/${locale}/blog`),
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: robotsDirectivesToMetadata(seo.robots),
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonical, `/${locale}/blog`),
      languages: {
        az: absoluteUrl("/az/blog"),
        en: absoluteUrl("/en/blog"),
        ru: absoluteUrl("/ru/blog"),
      },
    },
  };
}

export default async function BlogPage({ params: { locale } }: BlogPageProps) {
  const [rows, settings, t] = await Promise.all([
    blogService.listPostsForApiResponse(false),
    getBlogPageSettings(),
    getTranslations({ locale, namespace: "blog" }),
  ]);

  const posts = rows.map((r) => normalizeBlogIndexPost(r as LegacyBlogPostJson));

  const labels = {
    indexHeading: t("indexHeading"),
    defaultOverline: t("defaultOverline"),
    defaultHeroSubtitle: t("description"),
    defaultNewsletterTitle: t("defaultNewsletterTitle"),
    defaultNewsletterSubtitle: t("defaultNewsletterSubtitle"),
    featuredEyebrow: t("featuredEyebrow"),
    readLabel: t("readLabel"),
    readSuffix: t("readSuffix"),
    ctaRead: t("ctaRead"),
    featuredBadge: t("featuredBadge"),
    allTags: t("allTags"),
    sortNew: t("sortNew"),
    sortPopular: t("sortPopular"),
    searchPlaceholder: t("searchPlaceholder"),
    tagScrollHint: t("tagScrollHint"),
    emailPlaceholder: t("emailPlaceholder"),
    subscribe: t("subscribe"),
    subscribeOk: t("subscribeOk"),
    subscribeErr: t("subscribeErr"),
    loadMore: t("loadMore"),
    loadingMore: t("loadingMore"),
    allLoaded: t("allLoaded"),
    emptyTitle: t("emptyTitle"),
    emptyDesc: t("emptyDesc"),
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <BlogIndexClient locale={locale} posts={posts} settings={settings} labels={labels} />
    </div>
  );
}
