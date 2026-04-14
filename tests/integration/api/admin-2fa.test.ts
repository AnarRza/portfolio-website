import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import type { AdminUser } from "@prisma/client";

vi.mock("@/lib/audit/log", () => ({
  logAction: vi.fn(),
}));

const mockGetSessionUser = vi.fn();
const mockTotpPending = vi.fn();
vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    getSessionUser: (...a: unknown[]) => mockGetSessionUser(...a),
    getTotpPendingPayload: (...a: unknown[]) => mockTotpPending(...a),
    createSession: vi.fn(),
  };
});

const mockIron = vi.fn();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));
vi.mock("iron-session", () => ({
  getIronSession: (...a: unknown[]) => mockIron(...a),
}));

const mockFindById = vi.fn();
const mockUpdate = vi.fn();
vi.mock("@/lib/repositories/admin-user.repository", () => ({
  adminUserRepository: {
    findById: (...a: unknown[]) => mockFindById(...a),
    update: (...a: unknown[]) => mockUpdate(...a),
  },
}));

vi.mock("@/lib/env", () => ({
  getEnv: () => ({
    TOTP_SECRET: "k".repeat(32),
    SESSION_SECRET: "s".repeat(32),
    NODE_ENV: "test",
    ADMIN_USERNAME: "a",
    ADMIN_PASSWORD: "b",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
    REVALIDATE_SECRET: "r".repeat(32),
  }),
}));

import { GET as setupGet } from "@/app/api/admin/2fa/setup/route";
import { POST as verifyPost } from "@/app/api/admin/2fa/verify-setup/route";
import { DELETE as twofaDelete } from "@/app/api/admin/2fa/route";
import { POST as login2faPost } from "@/app/api/admin/login/2fa/route";

const ironStub = { save: async () => {}, destroy: () => {} };

function user(p: Partial<AdminUser> & Pick<AdminUser, "id">): AdminUser {
  return {
    id: p.id,
    username: p.username ?? "u",
    passwordHash: p.passwordHash ?? "$2a$12$abcdefghijklmnopqrstuv", // fake bcrypt
    role: p.role ?? "SUPER_ADMIN",
    email: p.email ?? null,
    displayName: p.displayName ?? null,
    avatarUrl: p.avatarUrl ?? null,
    isActive: p.isActive ?? true,
    lastLoginAt: p.lastLoginAt ?? null,
    totpSecret: p.totpSecret ?? null,
    totpEnabled: p.totpEnabled ?? false,
    totpVerifiedAt: p.totpVerifiedAt ?? null,
    backupCodes: p.backupCodes ?? [],
    passwordResetToken: p.passwordResetToken ?? null,
    passwordResetExpiry: p.passwordResetExpiry ?? null,
    createdAt: p.createdAt ?? new Date(),
    updatedAt: p.updatedAt ?? new Date(),
  };
}

describe("admin 2FA API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockGetSessionUser.mockReset();
    mockTotpPending.mockReset();
    mockFindById.mockReset();
    mockUpdate.mockReset();
  });

  it("setup GET 401 without iron session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await setupGet(new NextRequest("http://localhost/api/admin/2fa/setup"));
    expect(res.status).toBe(401);
  });

  it("setup GET 400 when already enabled", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(user({ id: "1", totpEnabled: true }));
    const res = await setupGet(new NextRequest("http://localhost/api/admin/2fa/setup"));
    expect(res.status).toBe(400);
  });

  it("verify POST 401 without session user", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await verifyPost(
      new NextRequest("http://localhost/api/admin/2fa/verify-setup", {
        method: "POST",
        body: JSON.stringify({ code: "123456" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("verify POST 400 without prior secret", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(user({ id: "1", totpEnabled: false, totpSecret: null }));
    const res = await verifyPost(
      new NextRequest("http://localhost/api/admin/2fa/verify-setup", {
        method: "POST",
        body: JSON.stringify({ code: "123456" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("login 2fa POST 401 without pending session", async () => {
    mockTotpPending.mockResolvedValue(null);
    const res = await login2faPost(
      new NextRequest("http://localhost/api/admin/login/2fa", {
        method: "POST",
        body: JSON.stringify({ code: "123456" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("login 2fa POST 400 when totp not configured", async () => {
    mockTotpPending.mockResolvedValue({
      adminId: "1",
      role: "SUPER_ADMIN",
      username: "a",
      loggedInAt: Date.now(),
      totpPending: true,
      totpVerified: false,
    });
    mockFindById.mockResolvedValue(user({ id: "1", totpEnabled: false }));
    const res = await login2faPost(
      new NextRequest("http://localhost/api/admin/login/2fa", {
        method: "POST",
        body: JSON.stringify({ code: "123456" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("DELETE 2fa 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await twofaDelete(
      new NextRequest("http://localhost/api/admin/2fa", {
        method: "DELETE",
        body: JSON.stringify({ password: "x", code: "123456" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("DELETE 2fa 400 when not enabled", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(user({ id: "1", totpEnabled: false }));
    const res = await twofaDelete(
      new NextRequest("http://localhost/api/admin/2fa", {
        method: "DELETE",
        body: JSON.stringify({ password: "x", code: "123456" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("verify POST 400 invalid json", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(user({ id: "1", totpSecret: "enc" }));
    const res = await verifyPost(
      new NextRequest("http://localhost/api/admin/2fa/verify-setup", {
        method: "POST",
        body: "not-json",
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("login 2fa POST 400 invalid json", async () => {
    mockTotpPending.mockResolvedValue({
      adminId: "1",
      role: "SUPER_ADMIN",
      username: "a",
      loggedInAt: Date.now(),
      totpPending: true,
      totpVerified: false,
    });
    const res = await login2faPost(
      new NextRequest("http://localhost/api/admin/login/2fa", {
        method: "POST",
        body: "x",
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("DELETE 2fa 400 invalid body", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(user({ id: "1", totpEnabled: true }));
    const res = await twofaDelete(
      new NextRequest("http://localhost/api/admin/2fa", {
        method: "DELETE",
        body: "{}",
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });
});
