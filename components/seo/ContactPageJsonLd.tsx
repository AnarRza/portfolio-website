

import { contactFAQs } from "@/lib/validation";
import { extractHeroProfileName, mergeSchemaOrgGraph } from "@/lib/seo/json-ld";
import { absoluteUrl } from "@/lib/seo/site-url";
import { configService } from "@/lib/services/config.service";
import { seoService } from "@/lib/services/seo.service";

export default async function ContactPageJsonLd({
  locale,
}: {
  locale: string;
}) {
  const [hero, contactSeo, siteDoc] = await Promise.all([
    configService.getHeroDocumentJson(),
    seoService.getSeoForPage("contact", locale),
    seoService.getSiteSeoDocument(),
  ]);

  const contactUrl = absoluteUrl(`/${locale}/contact`);
  const structured = (siteDoc.structuredData as Record<string, unknown>) ?? {};
  const email =
    typeof structured.email === "string" ? structured.email.trim() : "";
  const telephone =
    typeof structured.telephone === "string"
      ? structured.telephone.trim()
      : "";
  const sdName =
    typeof structured.name === "string" ? structured.name.trim() : "";
  const displayName =
    extractHeroProfileName(hero, locale).trim() || sdName || "Business";

  const contactPage: Record<string, unknown> = {
    "@type": "ContactPage",
    "@id": `${contactUrl}#contactpage`,
    url: contactUrl,
    name:
      contactSeo.title.trim() ||
      (locale === "az"
        ? "Əlaqə"
        : locale === "ru"
          ? "Контакты"
          : "Contact"),
    description: contactSeo.description.trim() || undefined,
  };

  if (email || telephone) {
    contactPage.mainEntity = {
      "@type": "ContactPoint",
      email: email || undefined,
      telephone: telephone || undefined,
      contactType: "customer service",
      availableLanguage: ["az", "en", "ru"],
      areaServed: "AZ",
    };
  }

  const faqEntities = contactFAQs.map((faq, index) => ({
    "@type": "Question" as const,
    "@id": `${contactUrl}#faq-${index + 1}`,
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  }));

  const faqPage: Record<string, unknown> = {
    "@type": "FAQPage",
    "@id": `${contactUrl}#faq`,
    mainEntity: faqEntities,
  };

  const graph: Record<string, unknown>[] = [contactPage, faqPage];

  if (email || telephone) {
    const lb: Record<string, unknown> = {
      "@type": "LocalBusiness",
      "@id": `${contactUrl}#localbusiness`,
      name: displayName,
      url: contactUrl,
    };
    if (email) lb.email = email;
    if (telephone) lb.telephone = telephone;
    const sameAs = structured.sameAs;
    if (Array.isArray(sameAs)) {
      const urls = sameAs.filter((u): u is string => typeof u === "string");
      if (urls.length) lb.sameAs = urls;
    }
    graph.unshift(lb);
  }

  const payload = mergeSchemaOrgGraph(graph, contactSeo.jsonLd);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
