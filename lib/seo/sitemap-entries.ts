

import type { MetadataRoute } from "next";

import { locales } from "@/i18n";
import { absoluteUrl } from "@/lib/seo/site-url";
import { blogService } from "@/lib/services/blog.service";
import { caseStudyService } from "@/lib/services/case-study.service";

const STATIC_SEGMENTS = ["", "/about", "/blog", "/contact", "/case-studies", "/testimonials"] as const;

function staticPriority(segment: (typeof STATIC_SEGMENTS)[number]): number {
  return segment === "" ? 1 : 0.7;
}

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const staticLastMod = new Date();
  const posts = await blogService.getPublishedPosts(undefined, {});
  const caseStudySlugs = await caseStudyService.publishedSlugs();

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const seg of STATIC_SEGMENTS) {
      const path = seg === "" ? `/${locale}` : `/${locale}${seg}`;
      entries.push({
        url: absoluteUrl(path),
        lastModified: staticLastMod,
        changeFrequency: "monthly",
        priority: staticPriority(seg),
      });
    }

    
    for (const post of posts) {
      entries.push({
        url: absoluteUrl(`/${locale}/blog/${post.slug}`),
        lastModified: post.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const slug of caseStudySlugs) {
      entries.push({
        url: absoluteUrl(`/${locale}/case-studies/${slug}`),
        lastModified: staticLastMod,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
