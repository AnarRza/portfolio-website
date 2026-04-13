import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const listPosts = vi.fn();

vi.mock("@/lib/services/blog.service", () => ({
  blogService: {
    listPostsForApiResponse: (...args: unknown[]) => listPosts(...args),
  },
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: vi.fn(),
}));

import { GET } from "@/app/api/blog/posts/route";
import { getSession } from "@/lib/auth/session";

describe("GET /api/blog/posts", () => {
  beforeEach(() => {
    listPosts.mockReset();
    vi.mocked(getSession).mockReset();
  });

  it("returns 200 JSON array for anonymous (published only)", async () => {
    listPosts.mockResolvedValueOnce([]);
    vi.mocked(getSession).mockResolvedValueOnce(null);
    const res = await GET(new NextRequest("http://localhost/api/blog/posts"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(listPosts).toHaveBeenCalledWith(false);
  });

  it("passes includeDrafts true when staff session present", async () => {
    listPosts.mockResolvedValueOnce([]);
    vi.mocked(getSession).mockResolvedValueOnce({
      adminId: "admin",
      role: "SUPER_ADMIN", username: "root",
      loggedInAt: Date.now(),
    });
    const res = await GET(new NextRequest("http://localhost/api/blog/posts"));
    expect(res.status).toBe(200);
    expect(listPosts).toHaveBeenCalledWith(true);
  });
});
