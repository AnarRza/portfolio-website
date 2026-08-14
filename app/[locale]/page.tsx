import { Suspense } from "react";

import Hero, { type HeroData } from "@/components/sections/Hero";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Services from "@/components/sections/Services";
import FAQ, { type FAQItemInput } from "@/components/sections/FAQ";
import About from "@/components/sections/About";
import Timeline from "@/components/sections/Timeline";
import SocialFeed from "@/components/sections/SocialFeed";
import Contact from "@/components/sections/Contact";
import SocialProof from "@/components/sections/SocialProof";
import { FeaturedCaseStudiesAsync } from "@/components/sections/FeaturedCaseStudiesAsync";
import {
  FeaturedCaseStudiesSuspenseFallback,
  TestimonialsSuspenseFallback,
} from "@/components/sections/HomeSectionSkeletons";
import { TestimonialsAsync } from "@/components/sections/TestimonialsAsync";
import MetricsCounter from "@/components/sections/MetricsCounter";
import Process from "@/components/sections/Process";
import Pricing from "@/components/sections/Pricing";
import BlogPreview from "@/components/sections/BlogPreview";
import {
  DEFAULT_FAQ_ITEMS,
  DEFAULT_FAQ_SUBTITLE,
  DEFAULT_FAQ_TITLE,
} from "@/lib/marketing/default-home-data";
import {
  getPricingResolved,
  getAboutHomeResolved,
  getTimelineResolved,
  getSelectedWorksResolved,
  getSocialFeedResolved,
} from "@/lib/marketing/site-config-marketing";
import { serviceRepository } from "@/lib/repositories/service.repository";
import { loadContactConfigFromDb } from "@/lib/public/contact-config-db";
import { buildHeroDataForHomePreview } from "@/lib/preview/merge-home-hero-preview";
import { getPreviewSession } from "@/lib/preview/preview-store";
import { blogService } from "@/lib/services/blog.service";
import { configService } from "@/lib/services/config.service";
import { trustedCompanyService } from "@/lib/services/trusted-company.service";
import { processService } from "@/lib/services/process.service";
import { statsRepository } from "@/lib/repositories/stats.repository";
import { setRequestLocale } from "next-intl/server";

export const dynamic = "force-dynamic";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function pickLocalizedLine(
  raw: unknown,
  locale: string,
  fallback: string,
): string {
  if (!isPlainObject(raw)) return fallback;
  const o = raw as Record<string, string>;
  const v =
    (typeof o[locale] === "string" ? o[locale] : "") ||
    (typeof o.en === "string" ? o.en : "") ||
    (typeof o.az === "string" ? o.az : "") ||
    (typeof o.ru === "string" ? o.ru : "");
  const t = v.trim();
  return t.length > 0 ? t : fallback;
}

export default async function Home({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams?: { preview?: string | string[] };
}) {
  const { locale } = params;
  setRequestLocale(locale);

  const previewRaw = searchParams?.preview;
  const previewToken =
    typeof previewRaw === "string"
      ? previewRaw
      : Array.isArray(previewRaw)
        ? previewRaw[0]
        : undefined;

  const blogPostsLimitRaw = await configService.getConfigValue(
    "blog_home.postsLimit",
  );
  const blogLimit =
    typeof blogPostsLimitRaw === "number" &&
    Number.isFinite(blogPostsLimitRaw) &&
    blogPostsLimitRaw >= 1 &&
    blogPostsLimitRaw <= 12
      ? Math.floor(blogPostsLimitRaw)
      : 3;

  const [
    heroRaw,
    trustedSection,
    statsSection,
    statsItems,
    processSection,
    pricingDoc,
    blogHeadingRaw,
    blogOverlineRaw,
    blogPosts,
    faqItemsRaw,
    faqTitleRaw,
    faqSubtitleRaw,
    aboutData,
    timelineItems,
    servicesData,
    servicesSettings,
    selectedWorksData,
    socialData,
    contactData,
  ] = await Promise.all([
    configService.getHeroDocumentJson(),
    trustedCompanyService.getTrustedSectionForPublic(),
    statsRepository.getStatsSection(),
    statsRepository.getStatItems(true),
    processService.getProcessSectionForPublic(),
    getPricingResolved(),
    configService.getConfigValue("blog_home.heading"),
    configService.getConfigValue("blog_home.overline"),
    blogService.getPublishedPosts(locale, { limit: blogLimit }),
    configService.getConfigValue("faq.items"),
    configService.getConfigValue("faq.title"),
    configService.getConfigValue("faq.subtitle"),
    getAboutHomeResolved(),
    getTimelineResolved(),
    serviceRepository.getServices(true),
    serviceRepository.getSettings(),
    getSelectedWorksResolved(),
    getSocialFeedResolved(),
    loadContactConfigFromDb(),
  ]);

  const blogOverlineDefault =
    locale === "en" ? "BLOG" : locale === "ru" ? "БЛОГ" : "BLOQ";
  const blogHeadingDefault =
    locale === "en"
      ? "Latest insights"
      : locale === "ru"
        ? "Свежие материалы"
        : "Son yazılar";
  const blogOverlineText = pickLocalizedLine(
    blogOverlineRaw,
    locale,
    blogOverlineDefault,
  );
  const blogHeadingText = pickLocalizedLine(
    blogHeadingRaw,
    locale,
    blogHeadingDefault,
  );

  let initialHero: HeroData | null =
    Object.keys(heroRaw).length > 0 ? (heroRaw as HeroData) : null;

  if (previewToken) {
    const session = getPreviewSession(previewToken);
    if (
      session?.section === "hero" &&
      session.data !== null &&
      typeof session.data === "object" &&
      !Array.isArray(session.data)
    ) {
      initialHero = buildHeroDataForHomePreview(
        heroRaw,
        session.data as Record<string, unknown>,
      );
    }
  }

  const faqItems = Array.isArray(faqItemsRaw) ? faqItemsRaw : DEFAULT_FAQ_ITEMS;
  const faqTitle = isPlainObject(faqTitleRaw) ? faqTitleRaw : DEFAULT_FAQ_TITLE;
  const faqSubtitle = isPlainObject(faqSubtitleRaw)
    ? faqSubtitleRaw
    : DEFAULT_FAQ_SUBTITLE;

  return (
    <div className="w-full">
      <Hero initialData={initialHero} />
      <div className="section-divider-wave" aria-hidden>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path
            d="M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z"
            className="fill-white dark:fill-zinc-950"
          />
        </svg>
      </div>
      <SocialProof data={trustedSection} />
      <Suspense fallback={<FeaturedCaseStudiesSuspenseFallback />}>
        <FeaturedCaseStudiesAsync locale={locale} />
      </Suspense>
      <MetricsCounter section={statsSection} items={statsItems} />
      <SelectedWorks data={selectedWorksData} />
      <Services services={servicesData} settings={servicesSettings} locale={locale} />
      <Process data={processSection} />
      <Pricing doc={pricingDoc} />
      <Suspense fallback={<TestimonialsSuspenseFallback />}>
        <TestimonialsAsync />
      </Suspense>
      <div className="section-divider-wave" aria-hidden>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path
            d="M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z"
            className="fill-white dark:fill-zinc-950"
          />
        </svg>
      </div>
      <BlogPreview
        locale={locale}
        posts={blogPosts}
        sectionOverline={blogOverlineText}
        sectionHeading={blogHeadingText}
      />
      <FAQ
        items={faqItems as FAQItemInput[]}
        title={faqTitle as FAQItemInput["question"]}
        subtitle={faqSubtitle as FAQItemInput["question"]}
      />
      <About data={aboutData} />
      <Timeline data={{ items: timelineItems }} />
      <SocialFeed data={{ links: socialData }} />
      <div className="section-divider-wave-dark" aria-hidden>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path
            d="M0,30 C240,0 480,60 720,30 C960,0 1200,60 1440,30 L1440,0 L0,0 Z"
            fill="#0A0F1E"
          />
        </svg>
      </div>
      <Contact data={contactData} />
    </div>
  );
}
