import Hero, { type HeroData } from "@/components/sections/Hero";
import SelectedWorks from "@/components/sections/SelectedWorks";
import Skills from "@/components/sections/Skills";
import FAQ, { type FAQItemInput } from "@/components/sections/FAQ";
import About from "@/components/sections/About";
import Testimonials from "@/components/sections/Testimonials";
import Timeline from "@/components/sections/Timeline";
import SocialFeed from "@/components/sections/SocialFeed";
import Contact from "@/components/sections/Contact";
import SocialProofBar from "@/components/sections/SocialProofBar";
import CaseStudies from "@/components/sections/CaseStudies";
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
  getCaseStudiesResolved,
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
    caseStudiesDoc,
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
    getCaseStudiesResolved(),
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
      <SocialProofBar data={socialProof} />
      <CaseStudies doc={caseStudiesDoc} />
      <MetricsCounter items={metricsHome.items} />
      <SelectedWorks />
      <Skills />
      <Process doc={processDoc} />
      <Pricing doc={pricingDoc} />
      <Testimonials />
      <BlogPreview locale={locale} posts={blogPosts} />
      <FAQ
        items={faqItems as FAQItemInput[]}
        title={faqTitle as FAQItemInput["question"]}
        subtitle={faqSubtitle as FAQItemInput["question"]}
      />
      <About />
      <Timeline />
      <SocialFeed />
      <Contact />
    </div>
  );
}
