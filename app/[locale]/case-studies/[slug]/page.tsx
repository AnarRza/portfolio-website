/**
 * @file page.tsx — /[locale]/case-studies/[slug]
 * @description Public case study detail from Prisma with optional admin preview.
 *
 * WHY: Replaces legacy JSON-driven case page with CMS-backed HTML + metrics + gallery.
 * HOW: `preview=true` + admin session loads any status; otherwise published-only + nav.
 * ALTERNATIVES: Draft preview via signed token (rejected: session gate is enough).
 *
 * @dependencies next-intl/server, @/lib/auth/session, @/lib/services/case-study.service
 * @sideEffects none (read-only)
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { GalleryLightbox } from "@/components/public/case-studies/GalleryLightbox";
import { MetricsShowcase } from "@/components/public/case-studies/MetricsShowcase";
import { RelatedCaseStudies } from "@/components/public/case-studies/RelatedCaseStudies";
import { CaseStudyNav } from "@/components/public/case-studies/CaseStudyNav";
import { getSession } from "@/lib/auth/session";
import { isRemoteHttpSrc } from "@/lib/image/remote-src";
import { locales } from "@/i18n";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { absoluteUrl } from "@/lib/seo/site-url";
import { seoService } from "@/lib/services/seo.service";
import {
  caseStudyService,
  mapCaseStudyToDetailPublic,
  type CaseStudyDetailPublic,
  type LocaleCode,
} from "@/lib/services/case-study.service";
import { sanitizeHtml } from "@/lib/utils/sanitize-html";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const slugs = await caseStudyService.publishedSlugs();
  const out: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    for (const slug of slugs) {
      out.push({ locale, slug });
    }
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const loc = (params.locale === "en" || params.locale === "ru"
    ? params.locale
    : "az") as LocaleCode;
  const res = await caseStudyService.getCaseStudyBySlug(params.slug, loc);
  if (res.ok === false) {
    return { title: "Case study" };
  }
  const d = res.data;
  const [seo, t] = await Promise.all([
    seoService.getSeoForPage("case-studies", params.locale),
    getTranslations({ locale: params.locale, namespace: "caseStudies" }),
  ]);
  const title = d.metaTitle || d.title;
  const description = d.metaDescription || d.summary;
  const ogFallback = absoluteUrl(
    `/api/og?title=${encodeURIComponent(title)}&subtitle=${encodeURIComponent(description)}&type=case`,
  );
  const ogImageUrl = resolveOgImageUrl(d.ogImage ?? seo.ogImage, ogFallback);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      url: absoluteUrl(`/${params.locale}/case-studies/${params.slug}`),
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    alternates: {
      canonical: resolveCanonicalUrl(
        seo.canonical,
        `/${params.locale}/case-studies/${params.slug}`,
      ),
      languages: {
        az: absoluteUrl(`/az/case-studies/${params.slug}`),
        en: absoluteUrl(`/en/case-studies/${params.slug}`),
        ru: absoluteUrl(`/ru/case-studies/${params.slug}`),
      },
    },
    robots: robotsDirectivesToMetadata(seo.robots),
  };
}

export default async function CaseStudyDetailPage({
  params,
  searchParams,
}: {
  params: { locale: string; slug: string };
  searchParams: { preview?: string };
}) {
  const loc = (params.locale === "en" || params.locale === "ru"
    ? params.locale
    : "az") as LocaleCode;
  const t = await getTranslations({ locale: params.locale, namespace: "caseStudies" });

  const preview =
    searchParams.preview === "true" || searchParams.preview === "1";
  const session = await getSession();

  let data: CaseStudyDetailPublic;

  if (preview && session?.adminId) {
    const row = await caseStudyService.getCaseStudyBySlugForPreview(params.slug);
    if (!row) notFound();
    data = mapCaseStudyToDetailPublic(row, loc);
  } else {
    const res = await caseStudyService.getCaseStudyDetailWithNav(
      params.slug,
      loc,
    );
    if (res.ok === false) notFound();
    data = res.data;
  }

  const related = await caseStudyService.getRelatedCaseStudies(
    data.id,
    loc,
    data.industryMatchKey,
    3,
  );

  const creativeLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: data.title,
    headline: data.title,
    description: data.summary,
    image: data.coverImage ? [absoluteUrl(data.coverImage)] : undefined,
    url: absoluteUrl(`/${params.locale}/case-studies/${params.slug}`),
  };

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
        name: t("breadcrumbIndex"),
        item: absoluteUrl(`/${params.locale}/case-studies`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: data.title,
        item: absoluteUrl(`/${params.locale}/case-studies/${params.slug}`),
      },
    ],
  };

  const labelFor = (m: (typeof data.metrics)[number]) => {
    if (loc === "en" && m.labelEn?.trim()) return m.labelEn;
    if (loc === "ru" && m.labelRu?.trim()) return m.labelRu;
    return m.labelAz;
  };

  return (
    <article className="min-h-screen bg-white pb-20 dark:bg-zinc-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="relative h-[min(52vh,520px)] w-full overflow-hidden">
        {data.coverImage ? (
          <Image
            src={data.coverImage}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="100vw"
            unoptimized={isRemoteHttpSrc(data.coverImage)}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-800 to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30 dark:from-black/95 dark:via-black/70" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-10 pt-24 text-white md:pb-14">
          <nav className="mb-4 text-sm text-white/80" aria-label="Breadcrumb">
            <Link href={`/${params.locale}`} className="hover:underline">
              {t("breadcrumbHome")}
            </Link>
            <span className="mx-2">/</span>
            <Link
              href={`/${params.locale}/case-studies`}
              className="hover:underline"
            >
              {t("breadcrumbIndex")}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white">{data.title}</span>
          </nav>
          <p className="text-sm font-semibold uppercase tracking-wider text-white/90">
            {data.industry || "—"}
          </p>
          <h1 className="mt-2 max-w-4xl font-display text-3xl font-bold leading-tight md:text-5xl">
            {data.title}
          </h1>
          {preview ? (
            <p className="mt-2 text-sm font-semibold text-amber-300">
              {t("previewBanner")}
            </p>
          ) : null}
        </div>
      </div>

      <div className="section-padding-x mx-auto grid max-w-6xl gap-10 py-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-8 flex flex-wrap gap-4 text-sm text-muted">
            {data.client ? (
              <span>
                <strong className="text-foreground">{t("client")}</strong>{" "}
                {data.client}
              </span>
            ) : null}
            {data.duration ? (
              <span>
                <strong className="text-foreground">{t("duration")}</strong>{" "}
                {data.duration}
              </span>
            ) : null}
            {data.year != null ? (
              <span>
                <strong className="text-foreground">{t("year")}</strong>{" "}
                {data.year}
              </span>
            ) : null}
            {data.projectUrl ? (
              <a
                href={data.projectUrl}
                className="font-semibold text-primary underline"
                target="_blank"
                rel="noreferrer"
              >
                {t("projectLink")}
              </a>
            ) : null}
          </div>

          <section className="mb-12">
            <h2 className="mb-3 text-xl font-bold">{t("challenge")}</h2>
            <div
              className="prose prose-slate max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(data.challengeHtml) }}
            />
          </section>
          <section className="mb-12">
            <h2 className="mb-3 text-xl font-bold">{t("solution")}</h2>
            <div
              className="prose prose-slate max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(data.solutionHtml) }}
            />
          </section>

          <MetricsShowcase metrics={data.metrics} labelFor={labelFor} />

          <section className="mb-12 mt-12">
            <h2 className="mb-4 text-xl font-bold">{t("gallery")}</h2>
            <GalleryLightbox images={data.galleryImages} altBase={data.title} />
          </section>

          <section className="mb-12">
            <h2 className="mb-3 text-xl font-bold">{t("result")}</h2>
            <div
              className="prose prose-slate max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(data.resultHtml) }}
            />
          </section>

          <div className="flex flex-wrap gap-2">
            {data.services.map((s) => (
              <span
                key={s}
                className="rounded-full bg-muted px-3 py-1 text-xs font-semibold"
              >
                {s}
              </span>
            ))}
          </div>

          {!preview ? (
            <CaseStudyNav
              locale={params.locale}
              older={data.older}
              newer={data.newer}
              prevLabel={t("navPrev")}
              nextLabel={t("navNext")}
            />
          ) : null}
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-elevated/50 p-4">
            <h3 className="text-sm font-bold uppercase text-muted">
              {t("sidebarClient")}
            </h3>
            <p className="mt-2 font-semibold">{data.client || "—"}</p>
            <p className="text-sm text-muted">{data.industry}</p>
          </div>
          <RelatedCaseStudies
            locale={params.locale}
            title={t("relatedTitle")}
            items={related}
          />
          <Link
            href={`/${params.locale}/contact`}
            className="block rounded-xl bg-[var(--ds-color-accent)] px-4 py-3 text-center text-sm font-bold text-[var(--ds-color-accent-fg)]"
          >
            {t("ctaContact")}
          </Link>
        </aside>
      </div>
    </article>
  );
}
