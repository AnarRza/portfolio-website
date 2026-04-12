/**
 * @file blog-page-settings.server.ts
 * @description Load blog index copy from SiteConfig — server-only (Prisma / Node).
 */

import {
  BLOG_PAGE_CONFIG_KEYS,
  type LocalizedBlogCopy,
} from "@/lib/blog/blog-page-settings.shared";
import { configRepository } from "@/lib/repositories/config.repository";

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
