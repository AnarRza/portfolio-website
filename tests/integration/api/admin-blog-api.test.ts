import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockIronSession = vi.fn();
const mockUpsertPost = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock("iron-session", () => ({
  getIronSession: (...a: unknown[]) => mockIronSession(...a),
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => {
    const s = await mockIronSession();
    if (!s?.adminId) return null;
    return { adminId: s.adminId, role: s.role, loggedInAt: Date.now() };
  },
  getSessionUser: async () => {
    const s = await mockIronSession();
    if (!s?.adminId) return null;
    return { id: s.adminId, username: s.username, role: s.role, isActive: true };
  },
  getIronSessionOptions: () => ({ password: "0".repeat(32), cookieName: "s" }),
}));

vi.mock("@/lib/services/blog.service", () => ({
  blogService: {
    upsertPostFromAdminBody: (...a: unknown[]) => mockUpsertPost(...a),
    listPostsForApiResponse: vi.fn().mockResolvedValue([]),
  },
  DuplicateSlugError: class extends Error {
    slug: string;
    constructor(s: string) {
      super(`Slug already exists: ${s}`);
      this.slug = s;
    }
  },
}));

vi.mock("@/lib/mappers/blog-api", () => ({
  blogPostToLegacyApi: (p: unknown) => p,
}));

import { POST } from "@/app/api/blog/posts/route";

const VALID_BODY = {
  title: { az: "Test", en: "Test", ru: "Тест" },
  excerpt: { az: "X", en: "X", ru: "X" },
  body: { az: "B", en: "B", ru: "B" },
};

function jsonReq(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/blog/posts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/blog/posts", () => {
  beforeEach(() => {
    mockIronSession.mockReset();
    mockUpsertPost.mockReset();
  });

  it("returns 401 when no admin session", async () => {
    mockIronSession.mockResolvedValue({});
    const res = await POST(jsonReq(VALID_BODY));
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("returns success when authenticated admin", async () => {
    mockIronSession.mockResolvedValue({
      adminId: "admin-1",
      role: "SUPER_ADMIN", username: "root",
      loggedInAt: Date.now(),
    });
    const fakePost = { id: "p1", slug: "test", ...VALID_BODY };
    mockUpsertPost.mockResolvedValueOnce(fakePost);

    const res = await POST(jsonReq(VALID_BODY));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  it("returns success for editor-role session", async () => {
    mockIronSession.mockResolvedValue({
      adminId: "editor-1",
      role: "EDITOR", username: "ed",
      loggedInAt: Date.now(),
    });
    const fakePost = { id: "p2", slug: "test2", ...VALID_BODY };
    mockUpsertPost.mockResolvedValueOnce(fakePost);

    const res = await POST(jsonReq(VALID_BODY));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });
});
