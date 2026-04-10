// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Regression tests for canonical site origin + absolute URL composition (SEO + OG + sitemap).
// ⚡ WHY THIS APPROACH: Direct `process.env` mutation with restore — `getSiteUrl` reads env at call time (no stale module cache).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { afterEach, describe, expect, it } from "vitest";

import { absoluteUrl, getSiteUrl } from "@/lib/seo/site-url";

describe("getSiteUrl", () => {
  const saved = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = saved;
  });

  it("returns env var origin when set", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://mysite.com/blog/extra";
    expect(getSiteUrl()).toBe("https://mysite.com");
  });

  it("returns localhost fallback when unset or empty", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("http://localhost:3000");
    process.env.NEXT_PUBLIC_SITE_URL = "   ";
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });

  it("returns fallback on invalid URL string", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "not-a-url";
    expect(getSiteUrl()).toBe("http://localhost:3000");
  });
});

describe("absoluteUrl", () => {
  const saved = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = saved;
  });

  it("prefixes path with site origin", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    expect(absoluteUrl("/blog")).toBe("https://example.com/blog");
  });

  it("normalizes missing leading slash", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    expect(absoluteUrl("az/contact")).toBe("https://example.com/az/contact");
  });
});
