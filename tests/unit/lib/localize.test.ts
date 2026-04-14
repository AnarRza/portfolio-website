import { describe, expect, it } from "vitest";

import { localizeField, localizeRolesList } from "@/lib/utils/localize";

describe("localizeField", () => {
  it("returns string as-is", () => {
    expect(localizeField("Hello", "en")).toBe("Hello");
  });

  it("picks locale from record", () => {
    expect(
      localizeField({ az: "A", en: "E", ru: "R" }, "en", ""),
    ).toBe("E");
  });

  it("falls back to az then fallback", () => {
    expect(localizeField({ az: "A", en: "", ru: "" }, "en", "x")).toBe("A");
  });
});

describe("localizeRolesList", () => {
  it("parses string array", () => {
    expect(localizeRolesList([" a ", "b"], "en")).toEqual(["a", "b"]);
  });

  it("picks locale array from record", () => {
    expect(
      localizeRolesList({ en: ["Dev"], az: ["Seo"] }, "en"),
    ).toEqual(["Dev"]);
  });
});
