import { describe, it, expect, vi, beforeEach } from "vitest";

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

import {
  createSession,
  destroySession,
  getSession,
  getAdminSessionCookieName,
} from "@/lib/auth/session";

describe("lib/auth/session", () => {
  beforeEach(() => hoisted.jar.clear());

  it("should return null when no cookie is present", async () => {
    // ARRANGE — empty jar (beforeEach)
    // ACT
    const s = await getSession();
    // ASSERT
    expect(s).toBeNull();
  });

  it("should return session payload after createSession", async () => {
    // ARRANGE
    const payload = {
      adminId: "u1",
      role: "admin" as const,
      loggedInAt: 1_700_000_000_000,
    };
    // ACT
    await createSession(null, payload);
    const s = await getSession();
    // ASSERT
    expect(s).toEqual(payload);
  });

  it("should clear session after destroySession", async () => {
    await createSession(null, {
      adminId: "u2",
      role: "editor",
      loggedInAt: 1,
    });
    await destroySession();
    expect(await getSession()).toBeNull();
  });

  it("should persist sealed cookie under the configured cookie name", async () => {
    await createSession(null, {
      adminId: "u3",
      role: "admin",
      loggedInAt: 1,
    });
    const name = getAdminSessionCookieName();
    expect(hoisted.jar.has(name)).toBe(true);
    expect((hoisted.jar.get(name) ?? "").length).toBeGreaterThan(16);
  });
});
