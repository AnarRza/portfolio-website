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

const mockOverview = vi.fn();
const mockPages = vi.fn();
const mockRefs = vi.fn();
vi.mock("@/lib/services/analytics.service", () => ({
  analyticsService: {
    getAdminOverview: (...a: unknown[]) => mockOverview(...a),
    getTopPages: (...a: unknown[]) => mockPages(...a),
    getTopReferrers: (...a: unknown[]) => mockRefs(...a),
  },
}));

import { GET as overviewGet } from "@/app/api/admin/analytics/overview/route";
import { GET as pagesGet } from "@/app/api/admin/analytics/pages/route";
import { GET as refsGet } from "@/app/api/admin/analytics/referrers/route";

const ironStub = { save: async () => {}, destroy: () => {} };

function stub(role: AdminUser["role"]): AdminUser {
  return {
    id: "u1",
    username: "t",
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

describe("admin analytics API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockGetSessionUser.mockReset();
    mockOverview.mockReset();
    mockPages.mockReset();
    mockRefs.mockReset();
  });

  it("overview 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await overviewGet(
      new NextRequest("http://localhost/api/admin/analytics/overview?from=x&to=y"),
    );
    expect(res.status).toBe(401);
  });

  it("overview 401 when totpPending", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "SUPER_ADMIN",
      username: "u",
      totpPending: true,
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await overviewGet(
      new NextRequest("http://localhost/api/admin/analytics/overview?from=x&to=y"),
    );
    expect(res.status).toBe(401);
  });

  it("overview 400 when from invalid", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "SUPER_ADMIN",
      username: "u",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("SUPER_ADMIN"));
    const res = await overviewGet(
      new NextRequest("http://localhost/api/admin/analytics/overview?from=bad&to=bad"),
    );
    expect(res.status).toBe(400);
  });

  it("overview 200 for super admin", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "SUPER_ADMIN",
      username: "u",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("SUPER_ADMIN"));
    mockOverview.mockResolvedValue({
      series: [],
      realtimeViews: 3,
      localeBreakdown: [],
    });
    const from = new Date("2026-01-01T00:00:00.000Z").toISOString();
    const to = new Date("2026-01-07T00:00:00.000Z").toISOString();
    const res = await overviewGet(
      new NextRequest(
        `http://localhost/api/admin/analytics/overview?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
    );
    expect(res.status).toBe(200);
    const j = (await res.json()) as { data: { realtimeViews: number } };
    expect(j.data.realtimeViews).toBe(3);
  });

  it("pages 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await pagesGet(
      new NextRequest("http://localhost/api/admin/analytics/pages?from=x&to=y"),
    );
    expect(res.status).toBe(401);
  });

  it("pages 400 invalid range", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "ADMIN",
      username: "u",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("ADMIN"));
    const res = await pagesGet(
      new NextRequest("http://localhost/api/admin/analytics/pages?from=bad&to=bad"),
    );
    expect(res.status).toBe(400);
  });

  it("pages 200", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "ADMIN",
      username: "u",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("ADMIN"));
    mockPages.mockResolvedValue([{ path: "/", count: 2 }]);
    const from = new Date("2026-01-01T00:00:00.000Z").toISOString();
    const to = new Date("2026-01-07T00:00:00.000Z").toISOString();
    const res = await pagesGet(
      new NextRequest(
        `http://localhost/api/admin/analytics/pages?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
    );
    expect(res.status).toBe(200);
  });

  it("referrers 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    mockGetSessionUser.mockResolvedValue(null);
    const res = await refsGet(
      new NextRequest("http://localhost/api/admin/analytics/referrers?from=x&to=y"),
    );
    expect(res.status).toBe(401);
  });

  it("referrers 400", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "EDITOR",
      username: "e",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("EDITOR"));
    const res = await refsGet(
      new NextRequest("http://localhost/api/admin/analytics/referrers?from=bad&to=bad"),
    );
    expect(res.status).toBe(400);
  });

  it("referrers 200 editor", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "EDITOR",
      username: "e",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("EDITOR"));
    mockRefs.mockResolvedValue([{ referrer: "https://x.com", count: 1 }]);
    const from = new Date("2026-01-01T00:00:00.000Z").toISOString();
    const to = new Date("2026-01-07T00:00:00.000Z").toISOString();
    const res = await refsGet(
      new NextRequest(
        `http://localhost/api/admin/analytics/referrers?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
    );
    expect(res.status).toBe(200);
  });

  it("overview uses service with parsed dates", async () => {
    mockIron.mockResolvedValue({
      adminId: "a",
      role: "VIEWER",
      username: "v",
      ...ironStub,
    });
    mockGetSessionUser.mockResolvedValue(stub("VIEWER"));
    mockOverview.mockResolvedValue({
      series: [{ date: "2026-01-01", uniqueVisits: 1, totalViews: 2 }],
      realtimeViews: 0,
      localeBreakdown: [{ locale: "az", count: 5 }],
    });
    const from = new Date("2026-01-01T00:00:00.000Z").toISOString();
    const to = new Date("2026-01-02T00:00:00.000Z").toISOString();
    const res = await overviewGet(
      new NextRequest(
        `http://localhost/api/admin/analytics/overview?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
    );
    expect(res.status).toBe(200);
    expect(mockOverview).toHaveBeenCalled();
  });
});
