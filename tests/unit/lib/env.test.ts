import { describe, it, expect } from "vitest";
import { parseServerEnv } from "@/lib/env";

describe("parseServerEnv", () => {
  const valid = {
    SESSION_SECRET: "s".repeat(32),
    ADMIN_USERNAME: "admin",
    ADMIN_PASSWORD: "secret",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
    REVALIDATE_SECRET: "r".repeat(32),
    NODE_ENV: "test" as const,
  };

  it("should throw when SESSION_SECRET is missing", () => {
    expect(() =>
      parseServerEnv({
        ...valid,
        SESSION_SECRET: undefined,
      })
    ).toThrow(/SESSION_SECRET/i);
  });

  it("should return a typed object when all required keys are valid", () => {
    const env = parseServerEnv(valid);
    expect(env.ADMIN_USERNAME).toBe("admin");
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://example.com");
    expect(env.REVALIDATE_SECRET.length).toBeGreaterThanOrEqual(32);
  });
});
