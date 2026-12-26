import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockIron = vi.fn();
const mockGetLeads = vi.fn();
const mockGetStats = vi.fn();
const mockExport = vi.fn();
const mockBulk = vi.fn();
const mockDetail = vi.fn();
const mockPatch = vi.fn();
const mockDelete = vi.fn();
const mockSoft = vi.fn();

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

vi.mock("@/lib/services/contact.service", () => ({
  contactService: {
    getLeadsForAdmin: (...a: unknown[]) => mockGetLeads(...a),
    getLeadStats: (...a: unknown[]) => mockGetStats(...a),
    exportLeadsCsv: (...a: unknown[]) => mockExport(...a),
    processBulkAction: (...a: unknown[]) => mockBulk(...a),
    getLeadDetailWithHistory: (...a: unknown[]) => mockDetail(...a),
    processLeadPatch: (...a: unknown[]) => mockPatch(...a),
    deleteSubmissionFromAdmin: (...a: unknown[]) => mockDelete(...a),
    softArchiveFromAdmin: (...a: unknown[]) => mockSoft(...a),
  },
}));

import { GET as getList } from "@/app/api/admin/leads/route";
import { GET as getStats } from "@/app/api/admin/leads/stats/route";
import { GET as getExport } from "@/app/api/admin/leads/export/route";
import { POST as postBulk } from "@/app/api/admin/leads/bulk/route";
import {
  GET as getById,
  PATCH as patchById,
  DELETE as deleteById,
} from "@/app/api/admin/leads/[id]/route";

const ironStub = { save: async () => {}, destroy: () => {} };

function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

describe("admin leads API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockGetLeads.mockReset();
    mockGetStats.mockReset();
    mockExport.mockReset();
    mockBulk.mockReset();
    mockDetail.mockReset();
    mockPatch.mockReset();
    mockDelete.mockReset();
    mockSoft.mockReset();
  });

  it("GET /api/admin/leads returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getList(new NextRequest("http://localhost/api/admin/leads"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/leads returns 200 with session + list payload", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGetLeads.mockResolvedValue({
      ok: true,
      data: [],
      total: 0,
      page: 1,
      totalPages: 1,
    });
    const res = await getList(new NextRequest("http://localhost/api/admin/leads"));
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data).toEqual([]);
    expect(j.total).toBe(0);
  });

  it("GET /api/admin/leads returns 400 when service rejects query", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGetLeads.mockResolvedValue({ ok: false, error: "Invalid query" });
    const res = await getList(new NextRequest("http://localhost/api/admin/leads"));
    expect(res.status).toBe(400);
  });

  it("GET /api/admin/leads/stats 401 without auth", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getStats(
      new NextRequest("http://localhost/api/admin/leads/stats"),
    );
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/leads/stats 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGetStats.mockResolvedValue({
      total: 1,
      new: 1,
      replied: 0,
      archived: 0,
      thisWeek: 1,
    });
    const res = await getStats(
      new NextRequest("http://localhost/api/admin/leads/stats"),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).total).toBe(1);
  });

  it("GET /api/admin/leads/export 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getExport(
      new NextRequest("http://localhost/api/admin/leads/export"),
    );
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/leads/export returns csv when ok", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockExport.mockResolvedValue({
      ok: true,
      csv: "id,name\n1,Test",
      filename: "x.csv",
    });
    const res = await getExport(
      new NextRequest("http://localhost/api/admin/leads/export"),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv");
  });

  it("POST /api/admin/leads/bulk 401", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await postBulk(
      new NextRequest("http://localhost/api/admin/leads/bulk", {
        method: "POST",
        body: JSON.stringify({ ids: ["a"], action: "markRead" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("POST /api/admin/leads/bulk 400 on invalid body", async () => {
    mockIron.mockResolvedValue(authedIron());
    const res = await postBulk(
      new NextRequest("http://localhost/api/admin/leads/bulk", {
        method: "POST",
        body: JSON.stringify({ ids: [], action: "markRead" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/admin/leads/bulk 200", async () => {
    mockIron.mockResolvedValue({
      adminId: "u1",
      role: "ADMIN", username: "ad",
      ...ironStub,
    });
    mockBulk.mockResolvedValue({ affected: 2 });
    const res = await postBulk(
      new NextRequest("http://localhost/api/admin/leads/bulk", {
        method: "POST",
        body: JSON.stringify({ ids: ["a", "b"], action: "markRead" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).affected).toBe(2);
  });

  it("GET /api/admin/leads/[id] 404", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockDetail.mockResolvedValue(null);
    const res = await getById(
      new NextRequest("http://localhost/api/admin/leads/x"),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(404);
  });

  it("PATCH /api/admin/leads/[id] 400 invalid json", async () => {
    mockIron.mockResolvedValue({
      adminId: "u1",
      role: "SUPER_ADMIN", username: "root",
      ...ironStub,
    });
    const res = await patchById(
      new NextRequest("http://localhost/api/admin/leads/x", {
        method: "PATCH",
        body: "not-json",
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(400);
  });

  it("DELETE /api/admin/leads/[id] soft uses softArchive", async () => {
    mockIron.mockResolvedValue({
      adminId: "u1",
      role: "SUPER_ADMIN", username: "root",
      ...ironStub,
    });
    mockSoft.mockResolvedValue(true);
    const res = await deleteById(
      new NextRequest("http://localhost/api/admin/leads/x"),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(200);
    expect(mockSoft).toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("DELETE /api/admin/leads/[id] hard=true calls delete", async () => {
    mockIron.mockResolvedValue({
      adminId: "u1",
      role: "SUPER_ADMIN", username: "root",
      ...ironStub,
    });
    mockDelete.mockResolvedValue(true);
    const res = await deleteById(
      new NextRequest("http://localhost/api/admin/leads/x?hard=true"),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(200);
    expect(mockDelete).toHaveBeenCalled();
  });
});
