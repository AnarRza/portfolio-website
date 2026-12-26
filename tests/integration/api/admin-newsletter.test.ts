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

vi.mock("svix", () => ({
  Webhook: class {
    constructor(_secret: string) {
      void _secret;
    }
    verify(_payload: string, _headers: Record<string, string>) {
      return { type: "email.opened", data: { tags: { campaign_id: "c1" } } };
    }
  },
}));

const mockSvc = vi.hoisted(() => ({
  getSubscribers: vi.fn(),
  getSubscriberStats: vi.fn(),
  importSubscribersCsv: vi.fn(),
  exportSubscribersCsv: vi.fn(),
  deleteSubscriber: vi.fn(),
  bulkSubscriberAction: vi.fn(),
  patchSubscriberStatus: vi.fn(),
  getCampaigns: vi.fn(),
  createCampaignFromAdmin: vi.fn(),
  updateCampaignFromAdmin: vi.fn(),
  deleteCampaignFromAdmin: vi.fn(),
  processCampaignSendBatch: vi.fn(),
  sendTestCampaignEmail: vi.fn(),
  subscribePublic: vi.fn(),
  confirmSubscription: vi.fn(),
  processWebhookEvent: vi.fn(),
}));

vi.mock("@/lib/services/newsletter.service", () => ({
  newsletterService: mockSvc,
  NewsletterValidationError: class extends Error {},
}));

vi.mock("@/lib/rate-limit/newsletter-subscribe", () => ({
  allowNewsletterSubscribe: vi.fn(() => true),
}));

import { GET as subList } from "@/app/api/admin/newsletter/subscribers/route";
import { GET as subStats } from "@/app/api/admin/newsletter/subscribers/stats/route";
import { GET as subExport } from "@/app/api/admin/newsletter/subscribers/export/route";
import { POST as subBulk } from "@/app/api/admin/newsletter/subscribers/bulk/route";
import {
  PATCH as subPatch,
  DELETE as subDel,
} from "@/app/api/admin/newsletter/subscribers/[id]/route";
import { GET as campList, POST as campPost } from "@/app/api/admin/newsletter/campaigns/route";
import { PATCH as campPatch } from "@/app/api/admin/newsletter/campaigns/[id]/route";
import { POST as campSend } from "@/app/api/admin/newsletter/campaigns/[id]/send/route";
import { POST as pubSub } from "@/app/api/newsletter/subscribe/route";
import { GET as confirmGet } from "@/app/api/newsletter/confirm/[token]/route";
import { POST as whResend } from "@/app/api/webhooks/resend/route";
import { allowNewsletterSubscribe } from "@/lib/rate-limit/newsletter-subscribe";

const ironStub = { save: async () => {}, destroy: () => {} };
function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

describe("admin newsletter API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    Object.values(mockSvc).forEach((fn) => (fn as ReturnType<typeof vi.fn>).mockReset());
    vi.mocked(allowNewsletterSubscribe).mockReturnValue(true);
  });

  it("GET subscribers 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await subList(new NextRequest("http://localhost/api/admin/newsletter/subscribers"));
    expect(res.status).toBe(401);
  });

  it("GET subscribers 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.getSubscribers.mockResolvedValue({
      ok: true,
      data: [],
      total: 0,
      page: 1,
    });
    const res = await subList(new NextRequest("http://localhost/api/admin/newsletter/subscribers"));
    expect(res.status).toBe(200);
  });

  it("GET stats 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await subStats(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/stats"),
    );
    expect(res.status).toBe(401);
  });

  it("PATCH subscriber 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.patchSubscriberStatus.mockResolvedValue({
      id: "s1",
      email: "a@b.com",
      status: "ACTIVE",
      source: null,
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      unsubscribedAt: null,
    });
    const res = await subPatch(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/s1", {
        method: "PATCH",
        body: JSON.stringify({ status: "ACTIVE" }),
      }),
      { params: { id: "s1" } },
    );
    expect(res.status).toBe(200);
  });

  it("DELETE subscriber 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.deleteSubscriber.mockResolvedValue(true);
    const res = await subDel(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/s1", {
        method: "DELETE",
      }),
      { params: { id: "s1" } },
    );
    expect(res.status).toBe(200);
  });

  it("POST bulk 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await subBulk(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/bulk", {
        method: "POST",
        body: JSON.stringify({ ids: ["a"], action: "delete" }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("POST bulk 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.bulkSubscriberAction.mockResolvedValue({ affected: 1 });
    const res = await subBulk(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/bulk", {
        method: "POST",
        body: JSON.stringify({ ids: ["a"], action: "delete" }),
      }),
    );
    expect(res.status).toBe(200);
  });

  it("GET export 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await subExport(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/export"),
    );
    expect(res.status).toBe(401);
  });

  it("GET export 200 CSV", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.exportSubscribersCsv.mockResolvedValue("email\na@b.com");
    const res = await subExport(
      new NextRequest("http://localhost/api/admin/newsletter/subscribers/export"),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")?.includes("text/csv")).toBe(true);
  });

  it("GET campaigns 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await campList(new NextRequest("http://localhost/api/admin/newsletter/campaigns"));
    expect(res.status).toBe(401);
  });

  it("GET campaigns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.getCampaigns.mockResolvedValue({ ok: true, data: [], total: 0, page: 1 });
    const res = await campList(new NextRequest("http://localhost/api/admin/newsletter/campaigns"));
    expect(res.status).toBe(200);
  });

  it("POST campaigns 201", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.createCampaignFromAdmin.mockResolvedValue({ id: "c1", subjectAz: "Hi" });
    const res = await campPost(
      new NextRequest("http://localhost/api/admin/newsletter/campaigns", {
        method: "POST",
        body: JSON.stringify({ subjectAz: "Hi", contentAz: "<p>x</p>" }),
      }),
    );
    expect(res.status).toBe(201);
  });

  it("PATCH campaign 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.updateCampaignFromAdmin.mockResolvedValue({ id: "c1" });
    const res = await campPatch(
      new NextRequest("http://localhost/api/admin/newsletter/campaigns/c1", {
        method: "PATCH",
        body: JSON.stringify({ subjectAz: "Updated" }),
      }),
      { params: { id: "c1" } },
    );
    expect(res.status).toBe(200);
  });

  it("POST send 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await campSend(
      new NextRequest("http://localhost/api/admin/newsletter/campaigns/c1/send", { method: "POST" }),
      { params: { id: "c1" } },
    );
    expect(res.status).toBe(401);
  });

  it("POST send 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockSvc.processCampaignSendBatch.mockResolvedValue({
      ok: true,
      sentCount: 10,
      total: 10,
      done: true,
    });
    const res = await campSend(
      new NextRequest("http://localhost/api/admin/newsletter/campaigns/c1/send", { method: "POST" }),
      { params: { id: "c1" } },
    );
    expect(res.status).toBe(200);
  });

  it("public subscribe 200", async () => {
    mockSvc.subscribePublic.mockResolvedValue({ ok: true });
    const res = await pubSub(
      new NextRequest("http://localhost/api/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({
          email: "user@example.com",
          website: "",
          locale: "az",
        }),
      }),
    );
    expect(res.status).toBe(200);
  });

  it("public subscribe 400 honeypot", async () => {
    const res = await pubSub(
      new NextRequest("http://localhost/api/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({
          email: "user@example.com",
          website: "filled",
          locale: "az",
        }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("public subscribe 429 rate limit", async () => {
    vi.mocked(allowNewsletterSubscribe).mockReturnValueOnce(false);
    const res = await pubSub(
      new NextRequest("http://localhost/api/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email: "u2@example.com", website: "", locale: "az" }),
      }),
    );
    expect(res.status).toBe(429);
  });

  it("confirm 404 invalid token", async () => {
    mockSvc.confirmSubscription.mockResolvedValue({ ok: false });
    const res = await confirmGet(
      new NextRequest("http://localhost/api/newsletter/confirm/bad"),
      { params: { token: "bad" } },
    );
    expect(res.status).toBe(404);
  });

  it("confirm 307 on success", async () => {
    mockSvc.confirmSubscription.mockResolvedValue({ ok: true });
    const res = await confirmGet(
      new NextRequest("http://localhost/api/newsletter/confirm/good?nextLocale=az"),
      { params: { token: "good" } },
    );
    expect(res.status).toBe(307);
  });

  it("webhook verifies and processes", async () => {
    mockSvc.processWebhookEvent.mockResolvedValue(undefined);
    const res = await whResend(
      new NextRequest("http://localhost/api/webhooks/resend", {
        method: "POST",
        headers: {
          "svix-id": "msgid",
          "svix-timestamp": "123456",
          "svix-signature": "v1,whsec",
        },
        body: JSON.stringify({ type: "email.opened", data: { tags: { campaign_id: "c1" } } }),
      }),
    );
    expect(res.status).toBe(200);
    expect(mockSvc.processWebhookEvent).toHaveBeenCalled();
  });
});
