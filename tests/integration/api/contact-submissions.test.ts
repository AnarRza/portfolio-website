import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockGetIronSession = vi.fn();

vi.mock("iron-session", () => ({
  getIronSession: (...args: unknown[]) => mockGetIronSession(...args),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock("@/lib/services/contact.service", () => ({
  contactService: {
    getSubmissionsLegacyForAdmin: vi.fn().mockResolvedValue([]),
    patchSubmissionFromAdmin: vi.fn().mockResolvedValue(null),
    deleteSubmissionFromAdmin: vi.fn().mockResolvedValue(true),
  },
}));

import { GET, DELETE } from "@/app/api/contact-submissions/route";

const ironStub = {
  save: async () => {},
  destroy: () => {},
};

describe("/api/contact-submissions", () => {
  beforeEach(() => mockGetIronSession.mockReset());

  it("should return 401 on GET without auth", async () => {
    mockGetIronSession.mockResolvedValue({ ...ironStub });
    const res = await GET(new NextRequest("http://localhost/api/contact-submissions"));
    expect(res.status).toBe(401);
  });

  it("should return 200 on GET with valid staff session", async () => {
    mockGetIronSession.mockResolvedValue({
      adminId: "a",
      role: "SUPER_ADMIN", username: "root",
      ...ironStub,
    });
    const res = await GET(new NextRequest("http://localhost/api/contact-submissions"));
    expect(res.status).toBe(200);
  });

  it("should return 401 on DELETE without auth", async () => {
    mockGetIronSession.mockResolvedValue({ ...ironStub });
    const res = await DELETE(
      new NextRequest("http://localhost/api/contact-submissions", {
        method: "DELETE",
        body: JSON.stringify({ id: "any" }),
        headers: { "content-type": "application/json" },
      })
    );
    expect(res.status).toBe(401);
  });
});
