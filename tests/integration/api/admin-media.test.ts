import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const mockIron = vi.fn();
const mockGetFiles = vi.fn();
const mockGetById = vi.fn();
const mockUpload = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockBulkDelete = vi.fn();
const mockStats = vi.fn();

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

vi.mock("@/lib/services/media.service", () => ({
  mediaService: {
    getMediaFiles: (...a: unknown[]) => mockGetFiles(...a),
    getMediaById: (...a: unknown[]) => mockGetById(...a),
    uploadFile: (...a: unknown[]) => mockUpload(...a),
    updateMedia: (...a: unknown[]) => mockUpdate(...a),
    deleteMedia: (...a: unknown[]) => mockDelete(...a),
    bulkDeleteMedia: (...a: unknown[]) => mockBulkDelete(...a),
    getMediaStats: (...a: unknown[]) => mockStats(...a),
  },
  MediaValidationError: class MediaValidationError extends Error {
    zodError = { flatten: () => ({}) };
  },
  MediaDuplicateError: class MediaDuplicateError extends Error {},
  MediaStorageConfigError: class MediaStorageConfigError extends Error {},
}));

import { GET as getList, POST as postUpload } from "@/app/api/admin/media/route";
import { GET as getStats } from "@/app/api/admin/media/stats/route";
import { PATCH as patchById, DELETE as deleteById } from "@/app/api/admin/media/[id]/route";
import { DELETE as bulkDelete } from "@/app/api/admin/media/bulk/route";

const ironStub = { save: async () => {}, destroy: () => {} };

function authedIron() {
  return { adminId: "admin-1", role: "SUPER_ADMIN", username: "root", ...ironStub };
}

describe("admin media API", () => {
  beforeEach(() => {
    mockIron.mockReset();
    mockGetFiles.mockReset();
    mockGetById.mockReset();
    mockUpload.mockReset();
    mockUpdate.mockReset();
    mockDelete.mockReset();
    mockBulkDelete.mockReset();
    mockStats.mockReset();
  });

  it("GET /api/admin/media returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getList(new NextRequest("http://localhost/api/admin/media"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/media returns 200 with session", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGetFiles.mockResolvedValue({
      ok: true,
      data: [],
      nextCursor: null,
      hasMore: false,
    });
    const res = await getList(new NextRequest("http://localhost/api/admin/media"));
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data).toEqual([]);
    expect(mockGetFiles).toHaveBeenCalled();
  });

  it("GET /api/admin/media applies folder filter in query", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockGetFiles.mockResolvedValue({
      ok: true,
      data: [{ id: "1", folder: "BLOG" }],
      nextCursor: null,
      hasMore: false,
    });
    const res = await getList(
      new NextRequest("http://localhost/api/admin/media?folder=BLOG"),
    );
    expect(res.status).toBe(200);
    expect(mockGetFiles).toHaveBeenCalledWith(
      expect.objectContaining({ folder: "BLOG" }),
    );
  });

  it("POST /api/admin/media returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const fd = new FormData();
    fd.set("file", new File([new Uint8Array([1])], "x.png", { type: "image/png" }));
    fd.set("folder", "GENERAL");
    const res = await postUpload(
      new NextRequest("http://localhost/api/admin/media", { method: "POST", body: fd }),
    );
    expect(res.status).toBe(401);
  });

  it("POST /api/admin/media returns 400 without file", async () => {
    mockIron.mockResolvedValue(authedIron());
    const fd = new FormData();
    fd.set("folder", "GENERAL");
    const res = await postUpload(
      new NextRequest("http://localhost/api/admin/media", { method: "POST", body: fd }),
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/admin/media returns 400 for wrong type (service error)", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockUpload.mockRejectedValue(new Error("Unsupported file type"));
    const fd = new FormData();
    fd.set("file", new File([new Uint8Array([1])], "x.bin", { type: "application/octet-stream" }));
    fd.set("folder", "GENERAL");
    const res = await postUpload(
      new NextRequest("http://localhost/api/admin/media", { method: "POST", body: fd }),
    );
    expect(res.status).toBe(400);
  });

  it("POST /api/admin/media returns 201 on success", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockUpload.mockResolvedValue({
      id: "m1",
      filename: "a.png",
      storagePath: "general/1-a.webp",
      publicUrl: "https://x.supabase.co/storage/v1/object/public/media/general/1-a.webp",
      folder: "GENERAL",
      mimeType: "image/webp",
      size: 12,
      width: 1,
      height: 1,
      altText: null,
      hash: "h",
      usedIn: [],
      uploadedBy: "admin-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const fd = new FormData();
    fd.set("file", new File([new Uint8Array([1, 2, 3])], "a.png", { type: "image/png" }));
    fd.set("folder", "GENERAL");
    const res = await postUpload(
      new NextRequest("http://localhost/api/admin/media", { method: "POST", body: fd }),
    );
    expect(res.status).toBe(201);
    const j = await res.json();
    expect(j.data.id).toBe("m1");
  });

  it("PATCH /api/admin/media/[id] returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await patchById(
      new NextRequest("http://localhost/api/admin/media/x", {
        method: "PATCH",
        body: JSON.stringify({ altText: "x" }),
      }),
      { params: Promise.resolve({ id: "x" }) },
    );
    expect(res.status).toBe(401);
  });

  it("PATCH /api/admin/media/[id] returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockUpdate.mockResolvedValue({
      id: "x",
      filename: "a",
      storagePath: "p",
      publicUrl: "u",
      folder: "BLOG",
      mimeType: "image/webp",
      size: 1,
      width: null,
      height: null,
      altText: "hello",
      hash: null,
      usedIn: [],
      uploadedBy: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    const res = await patchById(
      new NextRequest("http://localhost/api/admin/media/x", {
        method: "PATCH",
        body: JSON.stringify({ altText: "hello" }),
      }),
      { params: Promise.resolve({ id: "x" }) },
    );
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.data.altText).toBe("hello");
  });

  it("DELETE /api/admin/media/[id] returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await deleteById(new NextRequest("http://localhost/api/admin/media/x"), {
      params: Promise.resolve({ id: "x" }),
    });
    expect(res.status).toBe(401);
  });

  it("DELETE /api/admin/media/[id] returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockDelete.mockResolvedValue(undefined);
    const res = await deleteById(new NextRequest("http://localhost/api/admin/media/x"), {
      params: Promise.resolve({ id: "x" }),
    });
    expect(res.status).toBe(200);
  });

  it("DELETE /api/admin/media/bulk returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await bulkDelete(
      new NextRequest("http://localhost/api/admin/media/bulk", {
        method: "DELETE",
        body: JSON.stringify({ ids: ["a"] }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("DELETE /api/admin/media/bulk returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockBulkDelete.mockResolvedValue(2);
    const res = await bulkDelete(
      new NextRequest("http://localhost/api/admin/media/bulk", {
        method: "DELETE",
        body: JSON.stringify({
          ids: ["c123456789012345678901234", "c987654321098765432109876"],
        }),
      }),
    );
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.deleted).toBe(2);
  });

  it("GET /api/admin/media/stats returns 401 without session", async () => {
    mockIron.mockResolvedValue({ ...ironStub });
    const res = await getStats(new NextRequest("http://localhost/api/admin/media/stats"));
    expect(res.status).toBe(401);
  });

  it("GET /api/admin/media/stats returns 200", async () => {
    mockIron.mockResolvedValue(authedIron());
    mockStats.mockResolvedValue({
      totalCount: 3,
      totalSize: 100,
      thisMonth: 1,
      folderCounts: {
        BLOG: 1,
        TESTIMONIALS: 0,
        CASE_STUDIES: 1,
        ABOUT: 1,
        GENERAL: 0,
      },
    });
    const res = await getStats(new NextRequest("http://localhost/api/admin/media/stats"));
    expect(res.status).toBe(200);
    const j = await res.json();
    expect(j.totalCount).toBe(3);
  });
});
