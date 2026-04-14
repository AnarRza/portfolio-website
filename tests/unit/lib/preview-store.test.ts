import { describe, expect, it } from "vitest";

import {
  __resetPreviewStoreForTests,
  getPreviewSession,
  putPreviewSession,
} from "@/lib/preview/preview-store";

describe("preview-store", () => {
  it("stores and retrieves session by token", () => {
    __resetPreviewStoreForTests();
    const token = putPreviewSession("hero", { name: { az: "A", en: "A", ru: "A" } });
    expect(token.length).toBeGreaterThan(10);
    const row = getPreviewSession(token);
    expect(row?.section).toBe("hero");
    expect((row?.data as { name: { az: string } }).name.az).toBe("A");
  });

  it("returns null for unknown token", () => {
    __resetPreviewStoreForTests();
    expect(getPreviewSession("not-a-real-token")).toBeNull();
  });
});
