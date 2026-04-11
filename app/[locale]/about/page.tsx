// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: About page UI + route-level metadata from DB-backed SEO (`pageKey` "about").
// ⚡ WHY THIS APPROACH: `seoService` + translation fallbacks — admin overrides copy without redeploy.
// 🔍 SEO IMPACT: Unique title/description/canonical per locale; aligns with hreflang in root layout.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import About from "@/components/sections/About";
import { absoluteUrl } from "@/lib/seo/site-url";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { seoService } from "@/lib/services/seo.service";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const [seo, t] = await Promise.all([
    seoService.getSeoForPage("about", locale),
    getTranslations({ locale, namespace: "about" }),
  ]);

  const defaultTitle = t("title");
  const defaultDescription = t("description1");
  const title = seo.title.trim() ? seo.title : defaultTitle;
  const description = seo.description.trim()
    ? seo.description
    : defaultDescription;
  const ogImageUrl = resolveOgImageUrl(seo.ogImage, "/og-image.jpg");

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale:
        locale === "az" ? "az_AZ" : locale === "ru" ? "ru_RU" : "en_US",
      url: absoluteUrl(`/${locale}/about`),
      title,
      description,
      images: [
        { url: ogImageUrl, width: 1200, height: 630, alt: title },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
    robots: robotsDirectivesToMetadata(seo.robots),
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonical, `/${locale}/about`),
      languages: {
        az: absoluteUrl("/az/about"),
        en: absoluteUrl("/en/about"),
        ru: absoluteUrl("/ru/about"),
      },
    },
  };
}

export default async function AboutPage({ params: { locale } }: { params: { locale: string } }) {
  return <About />;
}