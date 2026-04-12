/**
 * @file blog-page-settings.ts
 * @description SiteConfig-backed copy for public blog index (hero + newsletter CTA).
 */

import { configRepository } from "@/lib/repositories/config.repository";

export type LocalizedBlogCopy = { az: string; en: string; ru: string };

export const BLOG_PAGE_CONFIG_KEYS = {
  heroOverline: "blog.hero.overline",
  heroSubtitle: "blog.hero.subtitle",
  newsletterTitle: "blog.newsletter.title",
  newsletterSubtitle: "blog.newsletter.subtitle",
} as const;

const EMPTY: LocalizedBlogCopy = { az: "", en: "", ru: "" };

function parseLocalized(v: unknown): LocalizedBlogCopy {
  if (!v || typeof v !== "object" || Array.isArray(v)) return EMPTY;
  const o = v as Record<string, unknown>;
  const s = (k: string) => (typeof o[k] === "string" ? o[k] : "") as string;
  return { az: s("az"), en: s("en"), ru: s("ru") };
}

export async function getBlogPageSettings(): Promise<{
  heroOverline: LocalizedBlogCopy;
  heroSubtitle: LocalizedBlogCopy;
  newsletterTitle: LocalizedBlogCopy;
  newsletterSubtitle: LocalizedBlogCopy;
}> {
  const [a, b, c, d] = await Promise.all([
    configRepository.get(BLOG_PAGE_CONFIG_KEYS.heroOverline),
    configRepository.get(BLOG_PAGE_CONFIG_KEYS.heroSubtitle),
    configRepository.get(BLOG_PAGE_CONFIG_KEYS.newsletterTitle),
    configRepository.get(BLOG_PAGE_CONFIG_KEYS.newsletterSubtitle),
  ]);
  return {
    heroOverline: parseLocalized(a?.value),
    heroSubtitle: parseLocalized(b?.value),
    newsletterTitle: parseLocalized(c?.value),
    newsletterSubtitle: parseLocalized(d?.value),
  };
}

export function pickLocalized(
  copy: LocalizedBlogCopy,
  locale: string,
): string {
  if (locale === "en" && copy.en.trim()) return copy.en.trim();
  if (locale === "ru" && copy.ru.trim()) return copy.ru.trim();
  return (copy.az.trim() || copy.en.trim() || copy.ru.trim()).trim();
}
