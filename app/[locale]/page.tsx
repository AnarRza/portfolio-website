import { Suspense } from "react";

import Hero, { type HeroData } from "@/components/sections/Hero";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Skills from "@/components/sections/Skills";
import FAQ, { type FAQItemInput } from "@/components/sections/FAQ";
import About from "@/components/sections/About";
import Timeline from "@/components/sections/Timeline";
import SocialFeed from "@/components/sections/SocialFeed";
import Contact from "@/components/sections/Contact";
import SocialProofBar from "@/components/sections/SocialProofBar";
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
  getMetricsHomeResolved,
  getPricingResolved,
  getProcessResolved,
  getSocialProofResolved,
} from "@/lib/marketing/site-config-marketing";
import { blogService } from "@/lib/services/blog.service";
import { configService } from "@/lib/services/config.service";
import { setRequestLocale } from "next-intl/server";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

export default async function Home({ params }: { params: { locale: string } }) {
  const { locale } = params;
  setRequestLocale(locale);

  const [
    heroRaw,
    socialProof,
    metricsHome,
    processDoc,
    pricingDoc,
    blogPosts,
    faqItemsRaw,
    faqTitleRaw,
    faqSubtitleRaw,
  ] = await Promise.all([
    configService.getHeroDocumentJson(),
    getSocialProofResolved(),
    getMetricsHomeResolved(),
    getProcessResolved(),
    getPricingResolved(),
    blogService.getPublishedPosts(locale, { limit: 3 }),
    configService.getConfigValue("faq.items"),
    configService.getConfigValue("faq.title"),
    configService.getConfigValue("faq.subtitle"),
  ]);

  const initialHero: HeroData | null =
    Object.keys(heroRaw).length > 0 ? (heroRaw as HeroData) : null;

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
      <SocialProofBar data={socialProof} />
      <Suspense fallback={<FeaturedCaseStudiesSuspenseFallback />}>
        <FeaturedCaseStudiesAsync locale={locale} />
      </Suspense>
      <MetricsCounter items={metricsHome.items} />
      <SelectedWorks />
      <Skills />
      <Process doc={processDoc} />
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
      <BlogPreview locale={locale} posts={blogPosts} />
      <FAQ
        items={faqItems as FAQItemInput[]}
        title={faqTitle as FAQItemInput["question"]}
        subtitle={faqSubtitle as FAQItemInput["question"]}
      />
      <About />
      <Timeline />
      <SocialFeed />
      <div className="section-divider-wave-dark" aria-hidden>
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
          <path
            d="M0,30 C240,0 480,60 720,30 C960,0 1200,60 1440,30 L1440,0 L0,0 Z"
            fill="#0A0F1E"
          />
        </svg>
      </div>
      <Contact />
    </div>
  );
}
