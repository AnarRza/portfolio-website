// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Global Person + WebSite JSON-LD for the locale layout (replaces hardcoded StructuredData).
// ⚡ WHY THIS APPROACH: Server component loads hero + home `SeoMeta`; merges admin `jsonLd` into one `@graph`.
// 🔍 SEO IMPACT: Knowledge graph baseline; admin can extend graph without losing Person/WebSite.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import {
  buildPersonJsonLd,
  buildWebSiteJsonLd,
  mergeSchemaOrgGraph,
  pickLocalizedString,
} from "@/lib/seo/json-ld";
import { getSiteUrl } from "@/lib/seo/site-url";
import { configService } from "@/lib/services/config.service";
import { seoService } from "@/lib/services/seo.service";

export default async function SiteJsonLd({ locale }: { locale: string }) {
  const [hero, seo, siteDoc] = await Promise.all([
    configService.getHeroDocumentJson(),
    seoService.getSeoForPage("home", locale),
    seoService.getSiteSeoDocument(),
  ]);

  const siteUrl = getSiteUrl();
  const structured = (siteDoc.structuredData as Record<string, unknown>) ?? {};
  const sdEmail =
    typeof structured.email === "string" ? structured.email.trim() : "";
  const sdPhone =
    typeof structured.telephone === "string"
      ? structured.telephone.trim()
      : "";
  const jobTitle =
    typeof structured.jobTitle === "string" ? structured.jobTitle.trim() : "";

  const siteName =
    seo.title.trim() ||
    pickLocalizedString(
      (hero.content as Record<string, unknown> | undefined)?.title,
      locale,
    ) ||
    "Portfolio";

  const person = buildPersonJsonLd(hero, locale, siteUrl, {
    jobTitle: jobTitle || undefined,
    email: sdEmail || undefined,
    telephone: sdPhone || undefined,
  });
  const website = buildWebSiteJsonLd(siteUrl, siteName);
  const payload = mergeSchemaOrgGraph([person, website], seo.jsonLd);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
