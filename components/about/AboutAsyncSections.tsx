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
import { Skeleton } from "@/components/ui/skeleton";
import { configService } from "@/lib/services/config.service";
import { cn } from "@/lib/cn";

export function AboutBlockSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("section-padding-x py-16 md:py-20", className)} aria-busy="true">
      <div className="mx-auto max-w-6xl space-y-4">
        <Skeleton variant="rect" className="h-10 w-48" height={40} />
        <Skeleton variant="text" lines={4} className="max-w-3xl" />
        <Skeleton variant="rect" className="mt-4 h-48 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export async function AboutHeroBlock({
  locale,
  heroPreview,
}: {
  locale: string;
  /** Draft from admin preview (`?preview=`), not persisted. */
  heroPreview?: unknown | null;
}) {
  const hero =
    heroPreview !== undefined && heroPreview !== null
      ? heroPreview
      : await configService.getConfigValue("about.hero");
  return (
    <>
      <AboutHero data={hero as AboutHeroData | null} locale={locale} />
      <WaveDivider from="dark" to="light" />
    </>
  );
}

export async function AboutValueBioBlock({
  locale,
}: {
  locale: string;
}) {
  const [valueProps, hero] = await Promise.all([
    configService.getConfigValue("about.value_props"),
    configService.getConfigValue("about.hero"),
  ]);
  return (
    <>
      <ValueProps data={valueProps as ValuePropItem[] | null} locale={locale} />
      <AboutBio data={hero as AboutHeroData | null} locale={locale} />
      <WaveDivider from="light" to="dark" flip />
    </>
  );
}

export async function AboutSkillsLanguagesBlock({
  locale,
}: {
  locale: string;
}) {
  const [skills, languages] = await Promise.all([
    configService.getConfigValue("about.skills"),
    configService.getConfigValue("about.languages"),
  ]);
  return (
    <>
      <SkillsSection data={skills as SkillsData | null} locale={locale} />
      <WaveDivider from="dark" to="light" />
      <Languages data={languages as LanguageItem[] | null} locale={locale} />
    </>
  );
}

export async function AboutCertsPressBlock({
  locale,
}: {
  locale: string;
}) {
  const [certifications, education, achievements, press] = await Promise.all([
    configService.getConfigValue("about.certifications"),
    configService.getConfigValue("about.education"),
    configService.getConfigValue("about.achievements"),
    configService.getConfigValue("about.press"),
  ]);
  return (
    <>
      <Certifications
        data={certifications as CertificationItem[] | null}
        locale={locale}
      />
      <Education
        data={education as EducationItem[] | null}
        locale={locale}
      />
      <AchievementsTimeline
        data={achievements as AchievementItem[] | null}
        locale={locale}
      />
      <FeaturedIn data={press as PressItem[] | null} locale={locale} />
      <WaveDivider from="light" to="dark" flip />
    </>
  );
}

export async function AboutPhilosophyBlock({
  locale,
}: {
  locale: string;
}) {
  const philosophy = await configService.getConfigValue("about.philosophy");
  return (
    <>
      <WorkPhilosophy
        data={philosophy as PhilosophyData | null}
        locale={locale}
      />
      <WaveDivider from="dark" to="light" />
    </>
  );
}

export async function AboutToolsFaqBookingBlock({
  locale,
}: {
  locale: string;
}) {
  const [tools, aboutFaq, booking] = await Promise.all([
    configService.getConfigValue("about.tools"),
    configService.getConfigValue("about.faq"),
    configService.getConfigValue("about.booking"),
  ]);
  return (
    <>
      <ToolsGrid data={tools as ToolItem[] | null} locale={locale} />
      <AboutFaq data={aboutFaq as AboutFaqItem[] | null} locale={locale} />
      <BookingCTA data={booking as BookingData | null} locale={locale} />
    </>
  );
}
