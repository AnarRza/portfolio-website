import { describe, it, expect, vi, beforeEach } from "vitest";

const hoisted = vi.hoisted(() => {
  const jar = new Map<string, string>();
  const logAction = vi.fn();
  return { jar, logAction };
});

vi.mock("@/lib/audit/log", () => ({
  logAction: (...args: unknown[]) => hoisted.logAction(...args),
}));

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

import { POST } from "@/app/api/admin/logout/route";
import { AuditAction } from "@/lib/audit/actions";
import {
  createSession,
  destroySession,
  getAdminSessionCookieName,
} from "@/lib/auth/session";

describe("POST /api/admin/logout", () => {
  beforeEach(() => {
    hoisted.jar.clear();
    hoisted.logAction.mockClear();
  });

  it("records audit when session existed", async () => {
    await createSession(null, {
      adminId: "admin-id",
      role: "SUPER_ADMIN",
      username: "root",
      loggedInAt: Date.now(),
    });
    expect(hoisted.jar.has(getAdminSessionCookieName())).toBe(true);

    const res = await POST();
    expect(res.status).toBe(200);

    expect(hoisted.logAction).toHaveBeenCalledWith(
      "admin-id",
      AuditAction.AUTH_LOGOUT,
      undefined,
      undefined,
      undefined,
      undefined,
    );
    await destroySession();
  });

  it("does not audit when no session", async () => {
    await destroySession();
    hoisted.logAction.mockClear();
    const res = await POST();
    expect(res.status).toBe(200);
    expect(hoisted.logAction).not.toHaveBeenCalled();
  });
});
