

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import AboutBio from "@/components/about/AboutBio";
import AboutFaq, { type AboutFaqItem } from "@/components/about/AboutFaq";
import BookingCTA, { type BookingData } from "@/components/about/BookingCTA";
import AboutHero, { type AboutHeroData } from "@/components/about/AboutHero";
import AchievementsTimeline, {
  type AchievementItem,
} from "@/components/about/AchievementsTimeline";
import Certifications, {
  type CertificationItem,
} from "@/components/about/Certifications";
import Education, {
  type EducationItem,
} from "@/components/about/Education";
import FeaturedIn, {
  type PressItem,
} from "@/components/about/FeaturedIn";
import Languages, {
  type LanguageItem,
} from "@/components/about/Languages";
import SkillsSection, {
  type SkillsData,
} from "@/components/about/SkillsSection";
import ToolsGrid, { type ToolItem } from "@/components/about/ToolsGrid";
import ValueProps, {
  type ValuePropItem,
} from "@/components/about/ValueProps";
import WaveDivider from "@/components/about/WaveDivider";
import WorkPhilosophy, {
  type PhilosophyData,
} from "@/components/about/WorkPhilosophy";
import { absoluteUrl } from "@/lib/seo/site-url";
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from "@/lib/seo/metadata-utils";
import { configService } from "@/lib/services/config.service";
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

export default async function AboutPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const [
    hero,
    valueProps,
    skills,
    achievements,
    timeline,
    philosophy,
    tools,
    certifications,
    education,
    languages,
    press,
    aboutFaq,
    booking,
  ] = await Promise.all([
    configService.getConfigValue("about.hero"),
    configService.getConfigValue("about.value_props"),
    configService.getConfigValue("about.skills"),
    configService.getConfigValue("about.achievements"),
    configService.getConfigValue("about.timeline"),
    configService.getConfigValue("about.philosophy"),
    configService.getConfigValue("about.tools"),
    configService.getConfigValue("about.certifications"),
    configService.getConfigValue("about.education"),
    configService.getConfigValue("about.languages"),
    configService.getConfigValue("about.press"),
    configService.getConfigValue("about.faq"),
    configService.getConfigValue("about.booking"),
  ]);


  return (
    <div className="w-full">
      {/* Dark: Hero */}
      <AboutHero data={hero as AboutHeroData | null} locale={locale} />
      <WaveDivider from="dark" to="light" />

      {/* Light: Value Props */}
      <ValueProps data={valueProps as ValuePropItem[] | null} locale={locale} />

      {/* Light: Bio (reuses hero data) */}
      <AboutBio data={hero as AboutHeroData | null} locale={locale} />
      <WaveDivider from="light" to="dark" flip />

      {/* Dark: Skills + Languages */}
      <SkillsSection data={skills as SkillsData | null} locale={locale} />
      <WaveDivider from="dark" to="light" />
      <Languages data={languages as LanguageItem[] | null} locale={locale} />

      {/* Light: Certifications */}
      <Certifications
        data={certifications as CertificationItem[] | null}
        locale={locale}
      />

      {/* Light: Education */}
      <Education
        data={education as EducationItem[] | null}
        locale={locale}
      />

      {/* Light: Achievements */}
      <AchievementsTimeline
        data={achievements as AchievementItem[] | null}
        locale={locale}
      />
      {/* Light: Press (if data exists) */}
      <FeaturedIn data={press as PressItem[] | null} locale={locale} />

      <WaveDivider from="light" to="dark" flip />

      {/* Dark: Philosophy */}
      <WorkPhilosophy
        data={philosophy as PhilosophyData | null}
        locale={locale}
      />
      <WaveDivider from="dark" to="light" />

      {/* Light: Tools */}
      <ToolsGrid data={tools as ToolItem[] | null} locale={locale} />

      {/* Light: FAQ */}
      <AboutFaq data={aboutFaq as AboutFaqItem[] | null} locale={locale} />

      {/* Accent: Booking CTA */}
      <BookingCTA data={booking as BookingData | null} locale={locale} />
    </div>
  );
}
