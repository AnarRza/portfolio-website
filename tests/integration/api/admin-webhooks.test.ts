import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import type { AdminUser } from "@prisma/client";

const mockGetSessionUser = vi.fn();
vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    getSessionUser: (...a: unknown[]) => mockGetSessionUser(...a),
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

const mockEnsure = vi.fn();
const mockUpdate = vi.fn();
vi.mock("@/lib/repositories/webhook-config.repository", () => ({
  webhookConfigRepository: {
    ensureRow: (...a: unknown[]) => mockEnsure(...a),
    update: (...a: unknown[]) => mockUpdate(...a),
  },
}));

vi.mock("@/lib/audit/log", () => ({
  logAction: vi.fn(),
}));

import { GET as whGet, PATCH as whPatch } from "@/app/api/admin/webhooks/route";
import { POST as whTestPost } from "@/app/api/admin/webhooks/test/route";

const ironStub = { save: async () => {}, destroy: () => {} };

function admin(role: AdminUser["role"]): AdminUser {
  return {
    id: "1",
    username: "a",
    passwordHash: "x",
    role,
    email: null,
    displayName: null,
    avatarUrl: null,
    isActive: true,
    lastLoginAt: null,
    totpSecret: null,
    totpEnabled: false,
    totpVerifiedAt: null,
    backupCodes: [],
    passwordResetToken: null,
    passwordResetExpiry: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

describe("admin webhooks API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockGetSessionUser.mockReset();
    mockEnsure.mockReset();
    mockUpdate.mockReset();
  });

  it("GET 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await whGet(new NextRequest("http://localhost/api/admin/webhooks"));
    expect(res.status).toBe(401);
  });

  it("GET 403 viewer settings read", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "VIEWER", username: "v", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("VIEWER"));
    const res = await whGet(new NextRequest("http://localhost/api/admin/webhooks"));
    expect(res.status).toBe(403);
  });

  it("GET 200 super admin", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "s", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("SUPER_ADMIN"));
    mockEnsure.mockResolvedValue({
      id: "webhooks",
      events: ["contact.new"],
      telegram: null,
      slack: null,
      discord: null,
      updatedAt: new Date(),
    });
    const res = await whGet(new NextRequest("http://localhost/api/admin/webhooks"));
    expect(res.status).toBe(200);
  });

  it("PATCH 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await whPatch(
      new NextRequest("http://localhost/api/admin/webhooks", {
        method: "PATCH",
        body: JSON.stringify({ events: [] }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("PATCH 400 invalid json", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "s", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("SUPER_ADMIN"));
    const res = await whPatch(
      new NextRequest("http://localhost/api/admin/webhooks", {
        method: "PATCH",
        body: "x",
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH 200 merges", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "SUPER_ADMIN", username: "s", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("SUPER_ADMIN"));
    mockEnsure.mockResolvedValue({
      id: "webhooks",
      events: ["contact.new"],
      telegram: { enabled: false },
      slack: null,
      discord: null,
      updatedAt: new Date(),
    });
    mockUpdate.mockResolvedValue({
      id: "webhooks",
      events: ["contact.new", "blog.published"],
      telegram: { enabled: true, chatId: "1", botTokenEnc: "e" },
      slack: null,
      discord: null,
      updatedAt: new Date(),
    });
    const res = await whPatch(
      new NextRequest("http://localhost/api/admin/webhooks", {
        method: "PATCH",
        body: JSON.stringify({
          events: ["contact.new", "blog.published"],
          telegram: { enabled: true, chatId: "1", botToken: "secret" },
        }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(200);
  });

  it("test POST 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await whTestPost(
      new NextRequest("http://localhost/api/admin/webhooks/test", {
        method: "POST",
        body: JSON.stringify({ platform: "telegram" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("test POST 400 invalid body", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("ADMIN"));
    const res = await whTestPost(
      new NextRequest("http://localhost/api/admin/webhooks/test", {
        method: "POST",
        body: JSON.stringify({ platform: "unknown" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("test POST 400 telegram not configured", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "ADMIN", username: "a", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("ADMIN"));
    mockEnsure.mockResolvedValue({
      id: "webhooks",
      events: ["contact.new"],
      telegram: { enabled: false },
      slack: null,
      discord: null,
      updatedAt: new Date(),
    });
    const res = await whTestPost(
      new NextRequest("http://localhost/api/admin/webhooks/test", {
        method: "POST",
        body: JSON.stringify({ platform: "telegram" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH 403 editor cannot update settings", async () => {
    mockIron.mockResolvedValue({ adminId: "1", role: "EDITOR", username: "e", ...ironStub });
    mockGetSessionUser.mockResolvedValue(admin("EDITOR"));
    const res = await whPatch(
      new NextRequest("http://localhost/api/admin/webhooks", {
        method: "PATCH",
        body: JSON.stringify({ events: ["contact.new"] }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(403);
  });
});
