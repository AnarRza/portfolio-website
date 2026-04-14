import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const mockGetIronSession = vi.fn();

vi.mock("iron-session", () => ({
  getIronSession: (...args: unknown[]) => mockGetIronSession(...args),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock("@/lib/env", () => ({
  env: { REVALIDATE_SECRET: "1".repeat(32) },
  getEnv: () => ({
    SESSION_SECRET: "0".repeat(32),
    REVALIDATE_SECRET: "1".repeat(32),
    NODE_ENV: "test" as const,
    ADMIN_USERNAME: "a",
    ADMIN_PASSWORD: "b",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
  }),
}));

import {
  requireAdmin,
  requireAdminOrRevalidateSecret,
} from "@/lib/auth/middleware";

const ironStub = {
  save: async () => {},
  destroy: () => {},
};

describe("requireAdmin", () => {
  beforeEach(() => mockGetIronSession.mockReset());

  it("should return 401 when there is no staff session", async () => {
    mockGetIronSession.mockResolvedValue({ ...ironStub });
    const handler = requireAdmin(async () => NextResponse.json({ ok: true }));
    const res = await handler(new NextRequest("http://localhost/x"));
    expect(res.status).toBe(401);
  });

  it("should return 401 when role is not staff", async () => {
    mockGetIronSession.mockResolvedValue({
      adminId: "x",
      role: "guest",
      username: "u",
      ...ironStub,
    });
    const handler = requireAdmin(async () => NextResponse.json({ ok: true }));
    const res = await handler(new NextRequest("http://localhost/x"));
    expect(res.status).toBe(401);
  });

  it("should call inner handler when SUPER_ADMIN is authenticated", async () => {
    mockGetIronSession.mockResolvedValue({
      adminId: "x",
      role: "SUPER_ADMIN",
      username: "root",
      ...ironStub,
    });
    const handler = requireAdmin(async () =>
      NextResponse.json({ ok: true }, { status: 200 }),
    );
    const res = await handler(new NextRequest("http://localhost/x"));
    expect(res.status).toBe(200);
  });

  it("should return 401 when totpPending is true", async () => {
    mockGetIronSession.mockResolvedValue({
      adminId: "x",
      role: "SUPER_ADMIN",
      username: "root",
      totpPending: true,
      ...ironStub,
    });
    const handler = requireAdmin(async () =>
      NextResponse.json({ ok: true }, { status: 200 }),
    );
    const res = await handler(new NextRequest("http://localhost/x"));
    expect(res.status).toBe(401);
  });

  it("should allow VIEWER role through requireAdmin", async () => {
    mockGetIronSession.mockResolvedValue({
      adminId: "x",
      role: "VIEWER",
      username: "v",
      ...ironStub,
    });
    const handler = requireAdmin(async () =>
      NextResponse.json({ ok: true }, { status: 200 }),
    );
    const res = await handler(new NextRequest("http://localhost/x"));
    expect(res.status).toBe(200);
  });
});

describe("requireAdminOrRevalidateSecret", () => {
  beforeEach(() => mockGetIronSession.mockReset());

  it("should allow valid x-revalidate-secret without session", async () => {
    mockGetIronSession.mockResolvedValue({ ...ironStub });
    const handler = requireAdminOrRevalidateSecret(async () =>
      NextResponse.json({ ok: true }),
    );
    const req = new NextRequest("http://localhost/x", {
      headers: { "x-revalidate-secret": "1".repeat(32) },
    });
    const res = await handler(req);
    expect(res.status).toBe(200);
  });
});
