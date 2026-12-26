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
const mockUpdate = vi.fn();
const mockPublish = vi.fn();
const mockArchive = vi.fn();
const mockDraft = vi.fn();
const mockToggleFeatured = vi.fn();
const mockDelete = vi.fn();
const mockReorder = vi.fn();
const mockResolveSlug = vi.fn();
const mockPublishedList = vi.fn();
const mockPublishedBySlug = vi.fn();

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

vi.mock("@/lib/services/case-study.service", () => ({
  caseStudyService: {
    getCaseStudiesForAdmin: (...a: unknown[]) => mockList(...a),
    getCaseStudyStats: (...a: unknown[]) => mockStats(...a),
    createCaseStudy: (...a: unknown[]) => mockCreate(...a),
    getCaseStudyById: (...a: unknown[]) => mockById(...a),
    updateCaseStudy: (...a: unknown[]) => mockUpdate(...a),
    publishCaseStudy: (...a: unknown[]) => mockPublish(...a),
    archiveCaseStudy: (...a: unknown[]) => mockArchive(...a),
    draftCaseStudy: (...a: unknown[]) => mockDraft(...a),
    toggleFeaturedCaseStudy: (...a: unknown[]) => mockToggleFeatured(...a),
    deleteCaseStudy: (...a: unknown[]) => mockDelete(...a),
    reorderCaseStudies: (...a: unknown[]) => mockReorder(...a),
    resolveSlugFromTitle: (...a: unknown[]) => mockResolveSlug(...a),
    getPublishedCaseStudies: (...a: unknown[]) => mockPublishedList(...a),
    getCaseStudyBySlug: (...a: unknown[]) => mockPublishedBySlug(...a),
  },
  CaseStudyValidationError: class CaseStudyValidationError extends Error {
    zodError = { flatten: () => ({}) };
  },
  DuplicateCaseStudySlugError: class DuplicateCaseStudySlugError extends Error {},
}));

import { GET as getAdminList, POST as postAdminCreate } from "@/app/api/admin/case-studies/route";
import { GET as getAdminStats } from "@/app/api/admin/case-studies/stats/route";
import { POST as postSlug } from "@/app/api/admin/case-studies/slug/route";
import { POST as postReorder } from "@/app/api/admin/case-studies/reorder/route";
import {
  GET as getAdminById,
  PATCH as patchAdminById,
  DELETE as deleteAdminById,
} from "@/app/api/admin/case-studies/[id]/route";
import { GET as getPublicList } from "@/app/api/case-studies/route";
import { GET as getPublicBySlug } from "@/app/api/case-studies/[slug]/route";

const ironStub = { save: async () => {}, destroy: () => {} };

function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

describe("admin case studies API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockList.mockReset();
    mockStats.mockReset();
    mockCreate.mockReset();
    mockById.mockReset();
    mockUpdate.mockReset();
    mockPublish.mockReset();
    mockArchive.mockReset();
    mockDraft.mockReset();
    mockToggleFeatured.mockReset();
    mockDelete.mockReset();
    mockReorder.mockReset();
    mockResolveSlug.mockReset();
    mockPublishedList.mockReset();
    mockPublishedBySlug.mockReset();
  });

  it("GET /api/admin/case-studies returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getAdminList(new NextRequest("http://localhost/api/admin/case-studies"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/case-studies returns 200 with session + list", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockList.mockResolvedValue({
      ok: true,
      data: [],
      total: 0,
      page: 1,
      totalPages: 1,
    });
    const res = await getAdminList(new NextRequest("http://localhost/api/admin/case-studies"));
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data).toEqual([]);
    expect(mockList).toHaveBeenCalled();
  });

  it("GET /api/admin/case-studies returns 400 when service rejects query", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockList.mockResolvedValue({ ok: false, error: "Invalid query" });
    const res = await getAdminList(new NextRequest("http://localhost/api/admin/case-studies"));
    expect(res.status).toBe(400);
  });

  it("GET /api/admin/case-studies filters by status when provided", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockList.mockResolvedValue({
      ok: true,
      data: [],
      total: 0,
      page: 1,
      totalPages: 1,
    });
    await getAdminList(
      new NextRequest("http://localhost/api/admin/case-studies?status=DRAFT"),
    );
    expect(mockList).toHaveBeenCalled();
    const arg = mockList.mock.calls[0][0] as Record<string, string | undefined>;
    expect(arg.status).toBe("DRAFT");
  });

  it("POST /api/admin/case-studies returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await postAdminCreate(
      new NextRequest("http://localhost/api/admin/case-studies", {
        method: "POST",
        body: JSON.stringify({ slug: "a-b" }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("POST /api/admin/case-studies returns 400 on invalid slug/body", async () => {
    mockIron.mockResolvedValue(authedIron());
    const { CaseStudyValidationError } = await import("@/lib/services/case-study.service");
    mockCreate.mockRejectedValue(new CaseStudyValidationError({ flatten: () => ({}) } as never));
    const res = await postAdminCreate(
      new NextRequest("http://localhost/api/admin/case-studies", {
        method: "POST",
        body: JSON.stringify({ slug: "BAD SLUG" }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/admin/case-studies returns 201 on create", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockCreate.mockResolvedValue({ id: "cs1", slug: "ok-case" });
    const res = await postAdminCreate(
      new NextRequest("http://localhost/api/admin/case-studies", {
        method: "POST",
        body: JSON.stringify({ ok: true }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(201);
  });

  it("GET /api/admin/case-studies/[id] returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getAdminById(new NextRequest("http://localhost/api/admin/cs1"), {
      params: Promise.resolve({ id: "cs1" }),
    });
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/case-studies/[id] returns 200 with metrics", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockById.mockResolvedValue({ id: "cs1", metrics: [{ id: "m1" }] });
    const res = await getAdminById(new NextRequest("http://localhost/api/admin/cs1"), {
      params: Promise.resolve({ id: "cs1" }),
    });
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data.metrics).toHaveLength(1);
  });

  it("PATCH publish returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockPublish.mockResolvedValue({ id: "cs1", status: "PUBLISHED" });
    const res = await patchAdminById(
      new NextRequest("http://localhost/api/admin/cs1", {
        method: "PATCH",
        body: JSON.stringify({ action: "publish" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: Promise.resolve({ id: "cs1" }) },
    );
    expect(res.status).toBe(200);
  });

  it("PATCH archive returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockArchive.mockResolvedValue({ id: "cs1", status: "ARCHIVED" });
    const res = await patchAdminById(
      new NextRequest("http://localhost/api/admin/cs1", {
        method: "PATCH",
        body: JSON.stringify({ action: "archive" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: Promise.resolve({ id: "cs1" }) },
    );
    expect(res.status).toBe(200);
  });

  it("DELETE returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await deleteAdminById(new NextRequest("http://localhost/api/admin/cs1"), {
      params: Promise.resolve({ id: "cs1" }),
    });
    expect(res.status).toBe(401);
  });

  it("DELETE returns 200 and cascades metrics in DB (service called)", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockDelete.mockResolvedValue(undefined);
    const res = await deleteAdminById(new NextRequest("http://localhost/api/admin/cs1"), {
      params: Promise.resolve({ id: "cs1" }),
    });
    expect(res.status).toBe(200);
    expect(mockDelete).toHaveBeenCalledWith("cs1", "admin-1", undefined);
  });

  it("POST /api/admin/case-studies/slug returns slug", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockResolveSlug.mockResolvedValue({ slug: "my-case" });
    const res = await postSlug(
      new NextRequest("http://localhost/api/admin/case-studies/slug", {
        method: "POST",
        body: JSON.stringify({ title: "My Case" }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.slug).toBe("my-case");
  });

  it("POST reorder returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await postReorder(
      new NextRequest("http://localhost/api/admin/case-studies/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: ["a"] }),
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("GET public list returns only published payload shape", async () => {
    mockPublishedList.mockResolvedValue({
      ok: true,
      data: [{ id: "1", slug: "a", title: "T", summary: "", client: "", industry: "", coverImage: null, services: [], metricsPreview: [] }],
      nextCursor: null,
      filterOptions: { services: [], industries: [] },
    });
    const res = await getPublicList(
      new NextRequest("http://localhost/api/case-studies?locale=az"),
    );
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data).toHaveLength(1);
  });

  it("GET public [slug] returns 404 for draft", async () => {
    mockPublishedBySlug.mockResolvedValue({ ok: false, error: "not_found" });
    const res = await getPublicBySlug(new NextRequest("http://localhost/api/case-studies/draft"), {
      params: Promise.resolve({ slug: "draft" }),
    });
    expect(res.status).toBe(404);
  });

  it("GET /api/admin/case-studies/stats returns counts", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockStats.mockResolvedValue({
      total: 2,
      published: 1,
      draft: 1,
      archived: 0,
      featured: 0,
    });
    const res = await getAdminStats(new NextRequest("http://localhost/api/admin/case-studies/stats"));
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.draft).toBe(1);
  });
});
