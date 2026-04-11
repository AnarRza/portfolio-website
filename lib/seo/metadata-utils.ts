

import type { Metadata } from "next";

import { absoluteUrl } from "@/lib/seo/site-url";

export function resolveCanonicalUrl(
  stored: string | null | undefined,
  pathFallback: string,
): string {
  if (stored?.trim()) {
    const s = stored.trim();
    if (/^https?:\/\//i.test(s)) return s;
    return absoluteUrl(s.startsWith("/") ? s : `/${s}`);
  }
  return absoluteUrl(pathFallback);
}

export function resolveOgImageUrl(
  image: string | null | undefined,
  fallbackPath: string,
): string {
  const usePath = image?.trim() || fallbackPath;
  const p = usePath.trim();
  if (/^https?:\/\//i.test(p)) return p;
  return absoluteUrl(p.startsWith("/") ? p : `/${p}`);
}

export function robotsDirectivesToMetadata(robots: string): Metadata["robots"] {
  const lower = robots.toLowerCase();
  const noindex = lower.includes("noindex");
  const nofollow = lower.includes("nofollow");
  return {
    index: !noindex,
    follow: !nofollow,
    googleBot: {
      index: !noindex,
      follow: !nofollow,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  };
}
