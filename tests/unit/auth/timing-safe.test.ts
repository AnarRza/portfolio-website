import { describe, it, expect } from "vitest";
import { timingSafeStringEqual } from "@/lib/auth/timing-safe";

describe("timingSafeStringEqual", () => {
  it("should return true when strings match exactly", () => {
    // ARRANGE
    const a = "same";
    const b = "same";
    // ACT
    const out = timingSafeStringEqual(a, b);
    // ASSERT
    expect(out).toBe(true);
  });

  it("should return false when strings differ", () => {
    expect(timingSafeStringEqual("a", "b")).toBe(false);
  });

  it("should return false when lengths differ", () => {
    expect(timingSafeStringEqual("short", "muchlonger")).toBe(false);
  });

  it("should handle empty strings", () => {
    expect(timingSafeStringEqual("", "")).toBe(true);
  });
});
