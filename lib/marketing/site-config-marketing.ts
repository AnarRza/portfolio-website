/**
 * Resolves marketing homepage payloads from SiteConfig with safe fallbacks (no JSON files).
 */

import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_METRICS_HOME,
  DEFAULT_NEWSLETTER_POPUP,
  DEFAULT_PRICING,
  DEFAULT_PROCESS,
  DEFAULT_SOCIAL_PROOF,
  type MetricItem,
  type NewsletterPopupConfig,
  type PricingDoc,
  type ProcessDoc,
  type SocialProofPayload,
} from "@/lib/marketing/default-home-data";
import { configService } from "@/lib/services/config.service";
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

function mapProcessSteps(arr: unknown[]): ProcessDoc["steps"] {
  return arr.map((s, idx) => {
    const o = isRecord(s) ? s : {};
    const desc =
      (isRecord(o.description) ? o.description : null) ??
      (isRecord(o.desc) ? o.desc : {});
    const title = (isRecord(o.title) ? o.title : {}) as ProcessDoc["steps"][0]["title"];
    const num =
      typeof o.number === "number"
        ? o.number
        : typeof o.order === "number"
          ? o.order
          : idx + 1;
    return {
      number: num,
      icon: typeof o.icon === "string" ? o.icon : undefined,
      title,
      description: desc as ProcessDoc["steps"][0]["description"],
      enabled: typeof o.enabled === "boolean" ? o.enabled : true,
      order: typeof o.order === "number" ? o.order : idx,
    };
  });
}

/** `process.steps` SiteConfig value: step array only, or full { steps, title, ... } */
export function normalizeProcessDoc(raw: unknown): ProcessDoc {
  if (Array.isArray(raw)) {
    const steps = mapProcessSteps(raw);
    return { ...DEFAULT_PROCESS, steps };
  }
  if (isRecord(raw) && Array.isArray(raw.steps)) {
    const steps = mapProcessSteps(raw.steps as unknown[]).filter(
      (s) => s.enabled !== false,
    );
    return {
      overline: isRecord(raw.overline)
        ? (raw.overline as ProcessDoc["overline"])
        : DEFAULT_PROCESS.overline,
      title: isRecord(raw.title)
        ? (raw.title as ProcessDoc["title"])
        : DEFAULT_PROCESS.title,
      subtitle: isRecord(raw.subtitle)
        ? (raw.subtitle as ProcessDoc["subtitle"])
        : DEFAULT_PROCESS.subtitle,
      steps: steps.length ? steps : DEFAULT_PROCESS.steps,
    };
  }
  return DEFAULT_PROCESS;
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

function mapSocialClient(
  row: SocialProofPayload["clients"][0] | Record<string, unknown>,
): SocialProofPayload["clients"][0] {
  const o = isRecord(row) ? row : {};
  const name = typeof o.name === "string" ? o.name : "";
  const logo =
    typeof o.logo === "string"
      ? o.logo
      : typeof o.logo_url === "string"
        ? o.logo_url
        : undefined;
  return {
    ...o,
    name,
    logo_url: logo ?? o.logo_url,
  } as SocialProofPayload["clients"][0];
}

export function normalizeSocialProof(raw: unknown): SocialProofPayload {
  if (!isRecord(raw)) return DEFAULT_SOCIAL_PROOF;
  const itemsRaw = raw.items;
  const clientsRaw = Array.isArray(itemsRaw) ? itemsRaw : raw.clients;
  const clients = Array.isArray(clientsRaw)
    ? (clientsRaw as unknown[]).map((c) => mapSocialClient(c as Record<string, unknown>))
    : [];
  const mergedClients =
    clients.length > 0 ? clients : DEFAULT_SOCIAL_PROOF.clients;
  const title =
    isRecord(raw.title) && (raw.title.az || raw.title.en || raw.title.ru)
      ? (raw.title as SocialProofPayload["title"])
      : undefined;
  const count =
    typeof raw.count === "number"
      ? raw.count
      : typeof raw.trustedCount === "number"
        ? raw.trustedCount
        : DEFAULT_SOCIAL_PROOF.trustedCount;
  const headline =
    title ??
    (isRecord(raw.headline)
      ? (raw.headline as SocialProofPayload["headline"])
      : DEFAULT_SOCIAL_PROOF.headline);
  return {
    trustedCount: count,
    headline,
    title,
    clients: mergedClients,
  };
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

export async function getSocialProofResolved(): Promise<SocialProofPayload> {
  const v = await cfg("social_proof");
  return normalizeSocialProof(v);
}

export async function getMetricsHomeResolved(): Promise<{ items: MetricItem[] }> {
  const v = await cfg("metrics.counters");
  return normalizeMetricsHome(v);
}

export async function getProcessResolved(): Promise<ProcessDoc> {
  const [stepsVal, headingVal, subtitleVal, overlineVal] = await Promise.all([
    cfg("process.steps"),
    cfg("process.heading"),
    cfg("process.subtitle"),
    cfg("process.overline"),
  ]);
  const doc = normalizeProcessDoc(stepsVal);
  return {
    ...doc,
    overline:
      isRecord(overlineVal) && (overlineVal.az || overlineVal.en || overlineVal.ru)
        ? (overlineVal as ProcessDoc["overline"])
        : doc.overline,
    title:
      isRecord(headingVal) && (headingVal.az || headingVal.en || headingVal.ru)
        ? (headingVal as ProcessDoc["title"])
        : doc.title,
    subtitle:
      isRecord(subtitleVal) && (subtitleVal.az || subtitleVal.en || subtitleVal.ru)
        ? (subtitleVal as ProcessDoc["subtitle"])
        : doc.subtitle,
  };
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

export async function getSkillsResolved(): Promise<any> {
  const skillsVal = await cfg("skills.items");
  return isRecord(skillsVal) ? skillsVal : { categories: [] };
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
    social_proof,
    metrics_home,
    process_steps,
    pricing_tiers,
    newsletter_popup,
  ] = await Promise.all([
    getSocialProofResolved(),
    getMetricsHomeResolved(),
    getProcessResolved(),
    getPricingResolved(),
    getNewsletterPopupResolved(),
  ]);

  return {
    social_proof,
    metrics_home,
    process_steps,
    pricing_tiers,
    newsletter_popup,
  };
}
