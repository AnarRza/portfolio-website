// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Shared JSON-LD helpers (hero name, locale picks, admin `jsonLd` merge) for Schema.org output.
// ⚡ WHY THIS APPROACH: Pure functions + single `@graph` bundle where possible — fewer conflicting duplicate entities.
// 🔄 ALTERNATIVES: Only admin-pasted JSON (rejected: no Person/WebSite baseline); multiple unrelated script tags (harder to dedupe).
// 🔍 SEO IMPACT: Valid graph + optional rich-result types (Article, FAQPage, LocalBusiness) when data exists.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export function pickLocalizedString(
  value: unknown,
  locale: string,
): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const m = value as Record<string, unknown>;
    const v = m[locale] ?? m.en ?? m.az ?? m.ru;
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

/** Resolves `hero.profile.name` (string or per-locale map). */
export function extractHeroProfileName(
  hero: Record<string, unknown>,
  locale: string,
): string {
  const profile = hero.profile;
  if (!profile || typeof profile !== "object" || profile === null) {
    return "";
  }
  return pickLocalizedString(
    (profile as Record<string, unknown>).name,
    locale,
  );
}

function collectSameAsFromHeroSocial(
  hero: Record<string, unknown>,
): string[] {
  const social = hero.socialMedia;
  if (!social || typeof social !== "object" || social === null) {
    return [];
  }
  const s = social as Record<string, unknown>;
  const out: string[] = [];
  for (const key of ["linkedin", "github", "twitter", "instagram"] as const) {
    const v = s[key];
    if (typeof v === "string" && /^https?:\/\//i.test(v)) out.push(v);
  }
  return out;
}

export function buildPersonJsonLd(
  hero: Record<string, unknown>,
  locale: string,
  siteUrl: string,
  extras?: { jobTitle?: string; email?: string; telephone?: string },
): Record<string, unknown> {
  const name =
    extractHeroProfileName(hero, locale).trim() || "Portfolio Owner";
  const jobTitle =
    extras?.jobTitle?.trim() ||
    pickLocalizedString(
      (hero.content as Record<string, unknown> | undefined)?.title,
      locale,
    );
  const node: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name,
    url: siteUrl,
  };
  if (jobTitle) node.jobTitle = jobTitle;
  if (extras?.email) node.email = extras.email;
  if (extras?.telephone) node.telephone = extras.telephone;
  const sameAs = collectSameAsFromHeroSocial(hero);
  if (sameAs.length) node.sameAs = sameAs;
  return node;
}

export function buildWebSiteJsonLd(
  siteUrl: string,
  siteName: string,
): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: siteName.trim() || "Portfolio",
    url: siteUrl,
  };
}

/**
 * Merges programmatic `@graph` nodes with admin `SeoMeta.jsonLd` (object with optional `@graph` or a single typed node).
 */
export function mergeSchemaOrgGraph(
  baseGraph: Record<string, unknown>[],
  adminJsonLd: unknown,
): { "@context": string; "@graph": Record<string, unknown>[] } {
  const graph: Record<string, unknown>[] = [...baseGraph];
  if (adminJsonLd != null && typeof adminJsonLd === "object") {
    if (Array.isArray(adminJsonLd)) {
      for (const item of adminJsonLd) {
        if (item && typeof item === "object" && !Array.isArray(item)) {
          graph.push(item as Record<string, unknown>);
        }
      }
    } else {
      const o = adminJsonLd as Record<string, unknown>;
      const nested = o["@graph"];
      if (Array.isArray(nested)) {
        for (const item of nested) {
          if (item && typeof item === "object" && !Array.isArray(item)) {
            graph.push(item as Record<string, unknown>);
          }
        }
      } else if (o["@type"]) {
        graph.push(o);
      }
    }
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
