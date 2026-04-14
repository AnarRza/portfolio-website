import { describe, expect, it } from "vitest";

import { buildHeroDataForHomePreview } from "@/lib/preview/merge-home-hero-preview";

describe("buildHeroDataForHomePreview", () => {
  it("merges flat admin payload into hero profile/content", () => {
    const base: Record<string, unknown> = {
      socialMedia: { github: "https://github.com/x" },
    };
    const flat: Record<string, unknown> = {
      name: { az: "N", en: "N", ru: "N" },
      photo: "https://example.com/p.jpg",
      roles: ["Role A"],
      bio: { az: "B", en: "B", ru: "B" },
      stats: [{ value: 7, label: { az: "il", en: "y", ru: "y" }, suffix: "+" }],
      cta: [
        {
          label: { az: "Layihələr", en: "P", ru: "P" },
          url: "/projects",
          style: "primary",
        },
      ],
    };
    const h = buildHeroDataForHomePreview(base, flat);
    expect(h.profile).toMatchObject({
      name: { az: "N", en: "N", ru: "N" },
      avatar: "https://example.com/p.jpg",
      yearsExperience: 7,
    });
    expect(h.content).toMatchObject({
      title: { az: "Role A", en: "Role A", ru: "Role A" },
      bio: { az: "B", en: "B", ru: "B" },
    });
  });
});
