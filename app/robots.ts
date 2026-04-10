// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Crawlers fetch `https://host/robots.txt` at the site root (not under `[locale]`).
// ⚡ WHY THIS APPROACH: `localePrefix: "always"` admin lives at `/az/admin/...` — disallow those paths explicitly.
// 🔄 ALTERNATIVES: Single `/admin/` disallow (rejected: does not match `/[locale]/admin/`); meta robots only (insufficient).
// 🔍 SEO IMPACT: Keeps admin UI out of crawl budgets; points to canonical `/sitemap.xml`.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { MetadataRoute } from "next";

import { locales } from "@/i18n";
import { absoluteUrl } from "@/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  const disallow = [
    "/api/",
    ...locales.map((locale) => `/${locale}/admin/`),
  ];

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow,
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
