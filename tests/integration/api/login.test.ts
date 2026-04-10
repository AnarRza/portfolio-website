import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const hoisted = vi.hoisted(() => {
  const jar = new Map<string, string>();
  return { jar };
});

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get(name: string) {
      const v = hoisted.jar.get(name);
      return v !== undefined ? { name, value: v } : undefined;
    },
    set(a: string | { name: string; value: string }, b?: string) {
      if (typeof a === "string") hoisted.jar.set(a, b!);
      else hoisted.jar.set(a.name, a.value);
    },
    delete(name: string) {
      hoisted.jar.delete(name);
    },
  }),
}));

import { POST } from "@/app/api/admin/login/route";
import { __resetLoginRateLimitForTests } from "@/lib/auth/login-rate-limit";
import { __resetEnvCacheForTests } from "@/lib/env";
import { getAdminSessionCookieName } from "@/lib/auth/session";

describe("POST /api/admin/login (integration-style)", () => {
  beforeEach(() => {
    hoisted.jar.clear();
    __resetLoginRateLimitForTests();
    __resetEnvCacheForTests();
  });

  function buildLoginRequest(
    body: object,
    forwardedFor = "9.9.9.9"
  ): NextRequest {
    return new NextRequest("http://localhost/api/admin/login", {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": forwardedFor,
      },
    });
  }

  it("should return 200 and set session cookie when credentials match env", async () => {
    const res = await POST(
      buildLoginRequest({
        username: "admin",
        password: "correct-horse-battery-staple",
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(hoisted.jar.has(getAdminSessionCookieName())).toBe(true);
  });

  it("should return 401 when password is wrong", async () => {
    const res = await POST(
      buildLoginRequest(
        { username: "admin", password: "wrong" },
        "7.7.7.7"
      )
    );
    expect(res.status).toBe(401);
  });

  it("should return 400 when Zod validation fails (missing fields)", async () => {
    const res = await POST(buildLoginRequest({}, "6.6.6.6"));
    expect(res.status).toBe(400);
  });

  it("should return 429 after 5 failed attempts from same IP in 15 minutes", async () => {
    const ip = "8.8.8.8";
    for (let i = 0; i < 5; i++) {
      const r = await POST(
        buildLoginRequest({ username: "admin", password: "bad" }, ip)
      );
      expect(r.status).toBe(401);
    }
    const sixth = await POST(
      buildLoginRequest({ username: "admin", password: "bad" }, ip)
    );
    expect(sixth.status).toBe(429);
  });
});
