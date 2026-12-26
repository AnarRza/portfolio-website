import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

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

vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  getSessionUser: async () => {
    const s = await mockIron();
    return s?.adminId ? { id: s.adminId, username: s.username, role: s.role, isActive: true } : null;
  },
}));

const mockGdpr = vi.hoisted(() => ({
  getGdprConfig: vi.fn(),
  getGdprConfigForPublic: vi.fn(),
  updateGdprConfig: vi.fn(),
  logConsent: vi.fn(),
  getConsentLogs: vi.fn(),
  getConsentStats: vi.fn(),
}));

vi.mock("@/lib/services/gdpr.service", () => ({
  gdprService: mockGdpr,
  clientIpFromRequest: () => "203.0.113.10",
}));

const mockAllowConsent = vi.hoisted(() => vi.fn((_ip: string) => true));
vi.mock("@/lib/rate-limit/consent-log", () => ({
  allowConsentLog: (ip: string) => mockAllowConsent(ip),
}));

import { GET as adminGdprGet, PATCH as adminGdprPatch } from "@/app/api/admin/gdpr/route";
import { GET as adminLogsGet } from "@/app/api/admin/gdpr/logs/route";
import { GET as adminStatsGet } from "@/app/api/admin/gdpr/stats/route";
import { POST as publicConsentPost } from "@/app/api/consent/route";

const ironStub = { save: async () => {}, destroy: () => {} };
function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

const sampleConfig = {
  id: "gdpr",
  bannerActive: true,
  bannerPosition: "bottom",
  titleAz: "T",
  titleEn: "T",
  titleRu: "T",
  descriptionAz: "D",
  descriptionEn: null,
  descriptionRu: null,
  necessaryLabelAz: "N",
  necessaryLabelEn: null,
  necessaryLabelRu: null,
  necessaryDescAz: "Nd",
  necessaryDescEn: null,
  necessaryDescRu: null,
  analyticsLabelAz: "A",
  analyticsLabelEn: null,
  analyticsLabelRu: null,
  analyticsDescAz: "Ad",
  analyticsDescEn: null,
  analyticsDescRu: null,
  marketingLabelAz: "M",
  marketingLabelEn: null,
  marketingLabelRu: null,
  marketingDescAz: "Md",
  marketingDescEn: null,
  marketingDescRu: null,
  cookiePolicyAz: "<p></p>",
  cookiePolicyEn: null,
  cookiePolicyRu: null,
  privacyPolicyAz: "<p></p>",
  privacyPolicyEn: null,
  privacyPolicyRu: null,
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

describe("admin GDPR API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockAllowConsent.mockReset();
    mockAllowConsent.mockImplementation(() => true);
    (Object.values(mockGdpr) as Array<ReturnType<typeof vi.fn>>).forEach((fn) => fn.mockReset());
  });

  it("GET /api/admin/gdpr 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminGdprGet(new NextRequest("http://localhost/api/admin/gdpr"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/gdpr 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGdpr.getGdprConfig.mockResolvedValue(sampleConfig);
    const res = await adminGdprGet(new NextRequest("http://localhost/api/admin/gdpr"));
    expect(res.status).toBe(200);
  });

  it("PATCH /api/admin/gdpr 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminGdprPatch(
      new NextRequest("http://localhost/api/admin/gdpr", {
        method: "PATCH",
        body: JSON.stringify({ bannerActive: false }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("PATCH /api/admin/gdpr 400 invalid body", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await adminGdprPatch(
      new NextRequest("http://localhost/api/admin/gdpr", {
        method: "PATCH",
        body: JSON.stringify({ bannerPosition: "top" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH /api/admin/gdpr 400 empty object", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await adminGdprPatch(
      new NextRequest("http://localhost/api/admin/gdpr", {
        method: "PATCH",
        body: JSON.stringify({}),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("PATCH /api/admin/gdpr 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGdpr.updateGdprConfig.mockResolvedValue({ ...sampleConfig, bannerActive: false });
    const res = await adminGdprPatch(
      new NextRequest("http://localhost/api/admin/gdpr", {
        method: "PATCH",
        body: JSON.stringify({ bannerActive: false }),
      }),
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { bannerActive: boolean };
    expect(body.bannerActive).toBe(false);
  });

  it("GET /api/admin/gdpr/logs 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminLogsGet(new NextRequest("http://localhost/api/admin/gdpr/logs"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/gdpr/logs 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGdpr.getConsentLogs.mockResolvedValue({ data: [], total: 0 });
    const res = await adminLogsGet(new NextRequest("http://localhost/api/admin/gdpr/logs"));
    expect(res.status).toBe(200);
  });

  it("GET /api/admin/gdpr/stats 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await adminStatsGet(new NextRequest("http://localhost/api/admin/gdpr/stats"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/gdpr/stats 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGdpr.getConsentStats.mockResolvedValue({
      total: 1,
      allAccepted: 0,
      necessaryOnly: 1,
      custom: 0,
      analyticsRate: 0,
      marketingRate: 0,
    });
    const res = await adminStatsGet(new NextRequest("http://localhost/api/admin/gdpr/stats"));
    expect(res.status).toBe(200);
  });

  it("POST /api/consent 201", async () => {
    mockGdpr.logConsent.mockResolvedValue({ id: "c1" });
    const res = await publicConsentPost(
      new NextRequest("http://localhost/api/consent", {
        method: "POST",
        body: JSON.stringify({
          necessary: true,
          analytics: false,
          marketing: false,
          locale: "az",
          userAgent: "vitest",
        }),
      }),
    );
    expect(res.status).toBe(201);
  });

  it("POST /api/consent 429 when rate limited", async () => {
    mockAllowConsent.mockReturnValue(false);
    const res = await publicConsentPost(
      new NextRequest("http://localhost/api/consent", {
        method: "POST",
        body: JSON.stringify({
          necessary: true,
          analytics: true,
          marketing: true,
        }),
      }),
    );
    expect(res.status).toBe(429);
  });

  it("GET admin config reflects banner inactive after PATCH (mock)", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGdpr.getGdprConfig.mockResolvedValue({ ...sampleConfig, bannerActive: false });
    const res = await adminGdprGet(new NextRequest("http://localhost/api/admin/gdpr"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { bannerActive: boolean };
    expect(body.bannerActive).toBe(false);
  });
});
