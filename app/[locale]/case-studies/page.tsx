/**
 * @file page.tsx — /[locale]/case-studies
 * @description Public case study index with SSR first page + client filters/load-more.
 *
 * WHY: SEO-friendly shell from server while interactive pagination stays client-driven.
 * HOW: `getPublishedCaseStudies` → props to `CaseStudiesPageClient`.
 * ALTERNATIVES: Infinite scroll observer (rejected: explicit “load more” button).
 *
 * @dependencies next-intl/server, @/lib/services/case-study.service
 * @sideEffects none (read-only)
 */

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { CaseStudiesHero } from "@/components/public/case-studies/CaseStudiesHero";
import { CaseStudiesPageClient } from "@/components/public/case-studies/CaseStudiesPageClient";
import { getSession } from "@/lib/auth/session";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { absoluteUrl } from "@/lib/seo/site-url";
import { seoService } from "@/lib/services/seo.service";
import {
  caseStudyService,
  type LocaleCode,
} from "@/lib/services/case-study.service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale;
  const [seo, t] = await Promise.all([
    seoService.getSeoForPage("case-studies", locale),
    getTranslations({ locale, namespace: "caseStudies" }),
  ]);
  const defaultTitle = t("indexMetaTitle");
  const defaultDescription = t("indexMetaDescription");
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
      url: absoluteUrl(`/${locale}/case-studies`),
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonical, `/${locale}/case-studies`),
      languages: {
        az: absoluteUrl("/az/case-studies"),
        en: absoluteUrl("/en/case-studies"),
        ru: absoluteUrl("/ru/case-studies"),
      },
    },
    robots: robotsDirectivesToMetadata(seo.robots),
  };
}

export default async function CaseStudiesIndexPage({
  params,
}: {
  params: { locale: string };
}) {
  const loc = (params.locale === "en" || params.locale === "ru"
    ? params.locale
    : "az") as LocaleCode;
  const [t, session] = await Promise.all([
    getTranslations({ locale: params.locale, namespace: "caseStudies" }),
    getSession(),
  ]);

  const res = await caseStudyService.getPublishedCaseStudies({
    locale: loc,
    limit: "12",
  });
  if (res.ok === false) {
    throw new Error(res.error);
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("breadcrumbHome"),
        item: absoluteUrl(`/${params.locale}`),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("breadcrumbSelf"),
        item: absoluteUrl(`/${params.locale}/case-studies`),
      },
    ],
  };

  const isAdminSession =
    !!session && (session.role === "admin" || session.role === "editor");
  const publishedBadge =
    res.nextCursor != null
      ? t("heroProjectBadgeMany", { count: res.data.length })
      : t("heroProjectBadge", { count: res.data.length });

  return (
    <div className="min-h-screen bg-[var(--color-bg)] pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <CaseStudiesHero
        overline={t("heroOverline")}
        title={t("indexTitle")}
        subtitle={t("heroSubtitle")}
        publishedBadge={publishedBadge}
      />
      <div className="section-padding-x mx-auto max-w-7xl pt-2">
        <CaseStudiesPageClient
          locale={params.locale}
          isAdminSession={isAdminSession}
          initial={{
            data: res.data,
            nextCursor: res.nextCursor,
            filterOptions: res.filterOptions,
          }}
        />
      </div>
    </div>
  );
}
