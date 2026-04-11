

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
