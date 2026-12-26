import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockIron = vi.fn();
const mockList = vi.fn();
const mockStats = vi.fn();
const mockCreate = vi.fn();
const mockById = vi.fn();
const mockApprove = vi.fn();
const mockReject = vi.fn();
const mockDelete = vi.fn();
const mockReorder = vi.fn();
const mockSubmit = vi.fn();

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

vi.mock("@/lib/recaptcha", () => ({
  verifyRecaptchaV3: async () => ({ ok: true, skipped: true }),
}));

vi.mock("@/lib/services/testimonial.service", () => ({
  testimonialService: {
    getTestimonialsForAdmin: (...a: unknown[]) => mockList(...a),
    getTestimonialStats: (...a: unknown[]) => mockStats(...a),
    createTestimonialFromAdmin: (...a: unknown[]) => mockCreate(...a),
    getTestimonialByIdAdmin: (...a: unknown[]) => mockById(...a),
    approveTestimonial: (...a: unknown[]) => mockApprove(...a),
    rejectTestimonial: (...a: unknown[]) => mockReject(...a),
    deleteTestimonialFromAdmin: (...a: unknown[]) => mockDelete(...a),
    reorderApprovedTestimonials: (...a: unknown[]) => mockReorder(...a),
    submitPublicTestimonial: (...a: unknown[]) => mockSubmit(...a),
  },
  TestimonialValidationError: class TestimonialValidationError extends Error {
    zodError = { flatten: () => ({}) };
  },
}));

import { GET as getList, POST as postList } from "@/app/api/admin/testimonials/route";
import { GET as getStats } from "@/app/api/admin/testimonials/stats/route";
import { PATCH as patchById, DELETE as deleteById } from "@/app/api/admin/testimonials/[id]/route";
import { POST as postReorder } from "@/app/api/admin/testimonials/reorder/route";
import { POST as postSubmit } from "@/app/api/testimonials/submit/route";
import { __resetTestimonialSubmitRateLimitForTests } from "@/lib/rate-limit/testimonial-submit";

const ironStub = { save: async () => {}, destroy: () => {} };

function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

describe("admin testimonials API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockList.mockReset();
    mockStats.mockReset();
    mockCreate.mockReset();
    mockById.mockReset();
    mockApprove.mockReset();
    mockReject.mockReset();
    mockDelete.mockReset();
    mockReorder.mockReset();
    mockSubmit.mockReset();
    __resetTestimonialSubmitRateLimitForTests();
  });

  it("GET /api/admin/testimonials returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getList(
      new NextRequest("http://localhost/api/admin/testimonials"),
    );
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/testimonials returns 200 with session + list", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockList.mockResolvedValue({
      ok: true,
      data: [],
      total: 0,
      page: 1,
    });
    const res = await getList(
      new NextRequest("http://localhost/api/admin/testimonials?status=PENDING"),
    );
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data).toEqual([]);
    expect(mockList).toHaveBeenCalled();
  });

  it("GET /api/admin/testimonials returns 400 when service rejects query", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockList.mockResolvedValue({ ok: false, error: "Invalid query" });
    const res = await getList(
      new NextRequest("http://localhost/api/admin/testimonials"),
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/admin/testimonials returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await postList(
      new NextRequest("http://localhost/api/admin/testimonials", {
        method: "POST",
        body: JSON.stringify({ nameAz: "a", textAz: "b" }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("POST /api/admin/testimonials returns 201 on success", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockCreate.mockResolvedValue({
      id: "t1",
      status: "APPROVED",
      featured: false,
      sortOrder: 0,
      rating: 5,
      nameAz: "A",
      nameEn: null,
      nameRu: null,
      companyAz: null,
      companyEn: null,
      companyRu: null,
      positionAz: null,
      positionEn: null,
      positionRu: null,
      textAz: "Hi",
      textEn: null,
      textRu: null,
      email: null,
      avatarUrl: null,
      logoUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      approvedAt: null,
      approvedBy: null,
    });
    const res = await postList(
      new NextRequest("http://localhost/api/admin/testimonials", {
        method: "POST",
        body: JSON.stringify({
          nameAz: "A",
          textAz: "Hi",
        }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(201);
  });

  it("GET /api/admin/testimonials/stats returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getStats(new NextRequest("http://localhost/stats"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/testimonials/stats returns 200 with counts", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockStats.mockResolvedValue({
      total: 1,
      pending: 0,
      approved: 1,
      rejected: 0,
      featured: 0,
    });
    const res = await getStats(new NextRequest("http://localhost/stats"));
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.total).toBe(1);
  });

  it("PATCH approve returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await patchById(
      new NextRequest("http://localhost/t1", {
        method: "PATCH",
        body: JSON.stringify({ action: "approve" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: { id: "t1" } },
    );
    expect(res.status).toBe(401);
  });

  it("PATCH approve returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockApprove.mockResolvedValue({
      id: "t1",
      status: "APPROVED",
      featured: false,
      sortOrder: 0,
      rating: 5,
      nameAz: "A",
      nameEn: null,
      nameRu: null,
      companyAz: null,
      companyEn: null,
      companyRu: null,
      positionAz: null,
      positionEn: null,
      positionRu: null,
      textAz: "Hi",
      textEn: null,
      textRu: null,
      email: null,
      avatarUrl: null,
      logoUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      approvedAt: new Date().toISOString(),
      approvedBy: "admin-1",
    });
    const res = await patchById(
      new NextRequest("http://localhost/t1", {
        method: "PATCH",
        body: JSON.stringify({ action: "approve" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: { id: "t1" } },
    );
    expect(res.status).toBe(200);
  });

  it("PATCH reject returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockReject.mockResolvedValue({
      id: "t1",
      status: "REJECTED",
      featured: false,
      sortOrder: 0,
      rating: 5,
      nameAz: "A",
      nameEn: null,
      nameRu: null,
      companyAz: null,
      companyEn: null,
      companyRu: null,
      positionAz: null,
      positionEn: null,
      positionRu: null,
      textAz: "Hi",
      textEn: null,
      textRu: null,
      email: null,
      avatarUrl: null,
      logoUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      approvedAt: null,
      approvedBy: null,
    });
    const res = await patchById(
      new NextRequest("http://localhost/t1", {
        method: "PATCH",
        body: JSON.stringify({ action: "reject" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: { id: "t1" } },
    );
    expect(res.status).toBe(200);
  });

  it("DELETE returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await deleteById(
      new NextRequest("http://localhost/t1", { method: "DELETE" }),
      { params: { id: "t1" } },
    );
    expect(res.status).toBe(401);
  });

  it("DELETE returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockDelete.mockResolvedValue(true);
    const res = await deleteById(
      new NextRequest("http://localhost/t1", { method: "DELETE" }),
      { params: { id: "t1" } },
    );
    expect(res.status).toBe(200);
  });

  it("POST reorder returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await postReorder(
      new NextRequest("http://localhost/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["a"] }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("POST reorder returns 400 when service rejects", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockReorder.mockResolvedValue({ ok: false, error: "bad" });
    const res = await postReorder(
      new NextRequest("http://localhost/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["a"] }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("public submit returns 400 on honeypot", async () => {
    const res = await postSubmit(
      new NextRequest("http://localhost/submit", {
        method: "POST",
        body: JSON.stringify({
          name: "A",
          email: "a@b.co",
          rating: 5,
          text: "Hi",
          website: "http://spam.com",
        }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("public submit rate limits after 2 posts per IP", async () => {
    mockSubmit.mockResolvedValue({ id: "new-id" });
    const body = JSON.stringify({
      name: "A",
      email: "a@b.co",
      rating: 5,
      text: "Hi",
    });
    const headers = {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.9",
    } as const;
    const r1 = await postSubmit(
      new NextRequest("http://localhost/submit", {
        method: "POST",
        body,
        headers: new Headers(headers),
      }),
    );
    const r2 = await postSubmit(
      new NextRequest("http://localhost/submit", {
        method: "POST",
        body,
        headers: new Headers(headers),
      }),
    );
    const r3 = await postSubmit(
      new NextRequest("http://localhost/submit", {
        method: "POST",
        body,
        headers: new Headers(headers),
      }),
    );
    expect(r1.status).toBe(201);
    expect(r2.status).toBe(201);
    expect(r3.status).toBe(429);
    expect(mockSubmit).toHaveBeenCalledTimes(2);
  });
});
