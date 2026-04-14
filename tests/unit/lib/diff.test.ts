import { describe, expect, it } from "vitest";

import { deepDiff, labelFieldAz } from "@/lib/utils/diff";

describe("deepDiff", () => {
  it("returns empty when equal", () => {
    expect(deepDiff({ a: 1 }, { a: 1 })).toEqual([]);
  });

  it("detects scalar change", () => {
    const c = deepDiff({ x: 1 }, { x: 2 });
    expect(c.length).toBe(1);
    expect(c[0]?.field).toBe("x");
  });

  it("detects nested change", () => {
    const c = deepDiff(
      { name: { az: "A", en: "B", ru: "C" } },
      { name: { az: "Z", en: "B", ru: "C" } },
    );
    expect(c.some((x) => x.field === "name.az")).toBe(true);
  });
});

describe("labelFieldAz", () => {
  it("maps known keys", () => {
    expect(labelFieldAz("photo")).toBe("Foto URL");
  });
});
