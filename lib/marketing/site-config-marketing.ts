/**
 * Resolves marketing homepage payloads from SiteConfig with safe fallbacks (no JSON files).
 */

import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_METRICS_HOME,
  DEFAULT_NEWSLETTER_POPUP,
  DEFAULT_PRICING,
  type MetricItem,
  type NewsletterPopupConfig,
  type PricingDoc,
} from "@/lib/marketing/default-home-data";
import { configService } from "@/lib/services/config.service";
import { processService } from "@/lib/services/process.service";
import { trustedCompanyService } from "@/lib/services/trusted-company.service";
import type { CaseStudiesFile } from "@/lib/case-studies/types";

async function cfg(key: string): Promise<unknown | null> {
  try {
    return await configService.getConfigValue(key);
  } catch (e) {
    console.error("[site-config-marketing] getConfigValue", key, e);
    return null;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/** Normalize DB `metrics.counters`: array of { number, numeric, prefix, suffix, label } or { items } */
export function normalizeMetricsHome(raw: unknown): { items: MetricItem[] } {
  if (isRecord(raw) && Array.isArray(raw.items)) {
    const items = raw.items as MetricItem[];
    if (items.length > 0) return { items };
  }
  if (Array.isArray(raw)) {
    const items: MetricItem[] = raw.map((row, i) => {
      const o = isRecord(row) ? row : {};
      const numeric =
        typeof o.numeric === "number"
          ? o.numeric
          : typeof o.number === "number"
            ? o.number
            : 0;
      return {
        id: typeof o.id === "string" ? o.id : `m${i + 1}`,
        prefix: typeof o.prefix === "string" ? o.prefix : undefined,
        suffix: typeof o.suffix === "string" ? o.suffix : "+",
        numeric,
        label: (isRecord(o.label) ? o.label : {}) as MetricItem["label"],
        description: isRecord(o.description)
          ? (o.description as MetricItem["description"])
          : undefined,
        icon: typeof o.icon === "string" ? o.icon : undefined,
      };
    });
    return { items };
  }
  return DEFAULT_METRICS_HOME;
}

export function normalizePricingDoc(raw: unknown): PricingDoc {
  if (Array.isArray(raw) && raw.length > 0) {
    return {
      tiers: raw as PricingDoc["tiers"],
      yearlyDiscount: 0.2,
      currency: "€",
    };
  }
  if (isRecord(raw) && Array.isArray(raw.tiers) && raw.tiers.length > 0) {
    return {
      tiers: raw.tiers as PricingDoc["tiers"],
      yearlyDiscount:
        typeof raw.yearlyDiscount === "number" ? raw.yearlyDiscount : 0.2,
      currency: typeof raw.currency === "string" ? raw.currency : "€",
      heading: isRecord(raw.heading)
        ? (raw.heading as PricingDoc["heading"])
        : undefined,
      guarantee: isRecord(raw.guarantee)
        ? (raw.guarantee as PricingDoc["guarantee"])
        : undefined,
    };
  }
  return DEFAULT_PRICING;
}

export function normalizeNewsletterPopup(raw: unknown): NewsletterPopupConfig {
  const d = DEFAULT_NEWSLETTER_POPUP;
  if (!isRecord(raw)) return d;
  const mergeL = (
    base: NewsletterPopupConfig["title"],
    patch: unknown,
  ): NewsletterPopupConfig["title"] => ({
    ...base,
    ...(isRecord(patch) ? (patch as Record<string, string>) : {}),
  });
  return {
    ...d,
    ...raw,
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : d.enabled,
    delayMs: typeof raw.delayMs === "number" ? raw.delayMs : d.delayMs,
    title: mergeL(d.title, raw.title),
    subtitle: mergeL(d.subtitle, raw.subtitle),
    placeholder: mergeL(d.placeholder, raw.placeholder),
    button: mergeL(d.button, raw.button),
    dismiss: mergeL(d.dismiss, raw.dismiss),
  };
}

export function normalizeCaseStudiesDoc(raw: unknown): CaseStudiesFile {
  if (isRecord(raw) && Array.isArray(raw.cases) && raw.cases.length > 0) {
    return raw as CaseStudiesFile;
  }
  return DEFAULT_CASE_STUDIES;
}

export async function getMetricsHomeResolved(): Promise<{ items: MetricItem[] }> {
  const v = await cfg("metrics.counters");
  return normalizeMetricsHome(v);
}

export async function getPricingResolved(): Promise<PricingDoc> {
  const [tiersVal, headingVal, guaranteeVal] = await Promise.all([
    cfg("pricing.tiers"),
    cfg("pricing.heading"),
    cfg("pricing.guarantee"),
  ]);
  const base = normalizePricingDoc(tiersVal);
  const heading = isRecord(headingVal)
    ? (headingVal as PricingDoc["heading"])
    : base.heading;
  const guarantee = isRecord(guaranteeVal)
    ? (guaranteeVal as PricingDoc["guarantee"])
    : base.guarantee;
  return { ...base, heading, guarantee };
}

export async function getNewsletterPopupResolved(): Promise<NewsletterPopupConfig> {
  const v = await cfg("newsletter.popup");
  return normalizeNewsletterPopup(v);
}

export async function getCaseStudiesResolved(): Promise<CaseStudiesFile> {
  const v = await cfg("case_studies");
  return normalizeCaseStudiesDoc(v);
}

export async function getAboutHomeResolved(): Promise<{ hero?: any }> {
  const heroVal = await cfg("about.hero");
  return { hero: isRecord(heroVal) ? heroVal : undefined };
}

export async function getTimelineResolved(): Promise<any[]> {
  const [timelineVal, educationVal] = await Promise.all([
    cfg("about.timeline"),
    cfg("about.education")
  ]);
  const timeline = Array.isArray(timelineVal) ? timelineVal.map((t, i) => ({ ...t, type: "work", id: `w${i}` })) : [];
  const education = Array.isArray(educationVal) ? educationVal.map((e, i) => ({
    ...e,
    type: "education",
    id: `e${i}`,
    title: e.degree || e.title,
    company: e.school || e.company
  })) : [];
  return [...timeline, ...education];
}

export async function getSelectedWorksResolved(): Promise<any> {
  const worksVal = await cfg("selected_works");
  return isRecord(worksVal) ? worksVal : { projects: [], filters: [], settings: {} };
}

export async function getSocialFeedResolved(): Promise<any> {
  const socialVal = await cfg("social.links");
  return Array.isArray(socialVal) ? socialVal : [];
}

export async function getPublicMarketingBundle() {
  const [
    trusted_companies,
    metrics_home,
    process_steps,
    pricing_tiers,
    newsletter_popup,
  ] = await Promise.all([
    trustedCompanyService.getTrustedSectionForPublic(),
    getMetricsHomeResolved(),
    processService.getProcessSectionForPublic(),
    getPricingResolved(),
    getNewsletterPopupResolved(),
  ]);

  return {
    trusted_companies,
    metrics_home,
    process_steps,
    pricing_tiers,
    newsletter_popup,
  };
}
