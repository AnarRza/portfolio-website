/**
 * @file blog-page-settings.shared.ts
 * @description Blog marketing copy types + locale picker — safe for Client Components (no DB).
 */

export type LocalizedBlogCopy = { az: string; en: string; ru: string };

export const BLOG_PAGE_CONFIG_KEYS = {
  heroOverline: "blog.hero.overline",
  heroSubtitle: "blog.hero.subtitle",
  newsletterTitle: "blog.newsletter.title",
  newsletterSubtitle: "blog.newsletter.subtitle",
} as const;

export function pickLocalized(
  copy: LocalizedBlogCopy,
  locale: string,
): string {
  if (locale === "en" && copy.en.trim()) return copy.en.trim();
  if (locale === "ru" && copy.ru.trim()) return copy.ru.trim();
  return (copy.az.trim() || copy.en.trim() || copy.ru.trim()).trim();
}
