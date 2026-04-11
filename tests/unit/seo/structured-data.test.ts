// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Lock Schema.org baseline nodes built from hero + site URL (JSON-LD regressions break rich-result eligibility).
// ⚡ WHY THIS APPROACH: Pure `buildPersonJsonLd` / `buildWebSiteJsonLd` — no DB, no Next runtime.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { describe, expect, it } from "vitest";

import {
  buildPersonJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo/json-ld";

describe("buildPersonJsonLd", () => {
  it("uses hero.profile.name when present", () => {
    const hero: Record<string, unknown> = {
      profile: { name: "Ayxan Marketing" },
      content: {},
    };
    const node = buildPersonJsonLd(hero, "az", "https://portfolio.test");
    expect(node["@type"]).toBe("Person");
    expect(node.name).toBe("Ayxan Marketing");
    expect(node["@id"]).toBe("https://portfolio.test/#person");
    expect(node.url).toBe("https://portfolio.test");
  });

  it("falls back when profile name missing", () => {
    const hero: Record<string, unknown> = { profile: {}, content: {} };
    const node = buildPersonJsonLd(hero, "en", "https://x.test");
    expect(node.name).toBe("Portfolio Owner");
  });
});

describe("buildWebSiteJsonLd", () => {
  it("sets WebSite url and @id from site origin", () => {
    const siteUrl = "https://portfolio.test";
    const node = buildWebSiteJsonLd(siteUrl, "My Brand");
    expect(node["@type"]).toBe("WebSite");
    expect(node.url).toBe(siteUrl);
    expect(node["@id"]).toBe(`${siteUrl}/#website`);
    expect(node.name).toBe("My Brand");
  });
});
