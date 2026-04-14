// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: `contact/page.tsx` is a client component — metadata must live in a parent server `layout`.
// ⚡ WHY THIS APPROACH: Thin layout + `generateMetadata` using `seoService` ("contact" pageKey).
// 🔍 SEO IMPACT: Contact route gets DB-driven title/OG/canonical/robots like other marketing pages.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { absoluteUrl } from "@/lib/seo/site-url";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { seoService } from "@/lib/services/seo.service";
import ContactPageJsonLd from "@/components/seo/ContactPageJsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const [seo, tContact, tMeta] = await Promise.all([
    seoService.getSeoForPage("contact", locale),
    getTranslations({ locale, namespace: "contact" }),
    getTranslations({ locale, namespace: "meta" }),
  ]);

  const defaultTitle = tContact("title");
  const defaultDescription = tContact("description");
  const title = seo.title.trim() ? seo.title : defaultTitle;
  const description = seo.description.trim()
    ? seo.description
    : defaultDescription;
  const ogImageUrl = resolveOgImageUrl(seo.ogImage, "/og-image.jpg");

  return {
    title,
    description,
    keywords: tMeta("keywords"),
    openGraph: {
      type: "website",
      locale:
        locale === "az" ? "az_AZ" : locale === "ru" ? "ru_RU" : "en_US",
      url: absoluteUrl(`/${locale}/contact`),
      siteName: "Portfolio",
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
      canonical: resolveCanonicalUrl(seo.canonical, `/${locale}/contact`),
      languages: {
        az: absoluteUrl("/az/contact"),
        en: absoluteUrl("/en/contact"),
        ru: absoluteUrl("/ru/contact"),
      },
    },
  };
}

export default async function ContactLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <>
      <ContactPageJsonLd locale={locale} />
      {children}
    </>
  );
}
