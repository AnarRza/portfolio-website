import FeaturedCaseStudies from "@/components/sections/FeaturedCaseStudies";
import {
  caseStudyService,
  type LocaleCode,
} from "@/lib/services/case-study.service";

export async function FeaturedCaseStudiesAsync({
  locale,
}: {
  locale: string;
}) {
  const loc = (locale === "en" || locale === "ru" ? locale : "az") as LocaleCode;
  const items = await caseStudyService.getFeaturedCaseStudies(loc, 6);
  if (!items.length) {
    return null;
  }
  return <FeaturedCaseStudies items={items} />;
}
