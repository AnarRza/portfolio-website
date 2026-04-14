import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import type { AdminUser } from "@prisma/client";

import { hasPermission } from "@/lib/auth/permissions";

const mockGetSessionUser = vi.fn();

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    getSessionUser: (...a: unknown[]) => mockGetSessionUser(...a),
    createSession: vi.fn().mockResolvedValue(undefined),
  };
});

const mockTeam = vi.hoisted(() => ({
  getTeamMembers: vi.fn(),
  getMemberById: vi.fn(),
  inviteMember: vi.fn(),
  updateMemberRole: vi.fn(),
  deactivateMember: vi.fn(),
  reactivateMember: vi.fn(),
  resendInvite: vi.fn(),
  inspectInviteToken: vi.fn(),
  acceptInvite: vi.fn(),
}));

vi.mock("@/lib/services/team.service", () => ({
  teamService: mockTeam,
}));

vi.mock("@/lib/repositories/invite.repository", () => ({
  inviteRepository: {
    findAllPending: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { GET as teamList, POST as teamInvite } from "@/app/api/admin/team/route";
import { GET as memberGet, PATCH as memberPatch } from "@/app/api/admin/team/[id]/route";
import { GET as invitesList } from "@/app/api/admin/team/invites/route";
import { POST as resend } from "@/app/api/admin/team/invites/[id]/resend/route";
import { GET as pubInvite, POST as acceptInvite } from "@/app/api/auth/invite/[token]/route";

function superUser(): AdminUser {
  return {
    id: "super-1",
    username: "root",
    passwordHash: "x",
    role: "SUPER_ADMIN",
    email: null,
    displayName: "Root",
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

function editorUser(): AdminUser {
  return { ...superUser(), id: "ed-1", role: "EDITOR", username: "ed" };
}

describe("hasPermission matrix", () => {
  it("SUPER_ADMIN can manage team", () => {
    expect(hasPermission("SUPER_ADMIN", "team", "read")).toBe(true);
    expect(hasPermission("SUPER_ADMIN", "team", "create")).toBe(true);
  });
  it("ADMIN cannot team", () => {
    expect(hasPermission("ADMIN", "team", "read")).toBe(false);
  });
  it("EDITOR can blog create", () => {
    expect(hasPermission("EDITOR", "blog", "create")).toBe(true);
  });
  it("VIEWER blog read only", () => {
    expect(hasPermission("VIEWER", "blog", "read")).toBe(true);
    expect(hasPermission("VIEWER", "blog", "create")).toBe(false);
  });
});

describe("/api/admin/team", () => {
  beforeEach(() => {
    mockGetSessionUser.mockReset();
    mockTeam.getTeamMembers.mockReset();
    mockTeam.inviteMember.mockReset();
  });

  it("GET 401 without session", async () => {
    mockGetSessionUser.mockResolvedValue(null);
    const res = await teamList(new NextRequest("http://localhost/api/admin/team"));
    expect(res.status).toBe(401);
  });

  it("GET 403 for EDITOR", async () => {
    mockGetSessionUser.mockResolvedValue(editorUser());
    const res = await teamList(new NextRequest("http://localhost/api/admin/team"));
    expect(res.status).toBe(403);
  });

  it("GET 200 for SUPER_ADMIN", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.getTeamMembers.mockResolvedValue([superUser()]);
    const res = await teamList(new NextRequest("http://localhost/api/admin/team"));
    expect(res.status).toBe(200);
  });

  it("POST invite 401", async () => {
    mockGetSessionUser.mockResolvedValue(null);
    const res = await teamInvite(
      new NextRequest("http://localhost/api/admin/team", {
        method: "POST",
        body: JSON.stringify({ email: "a@b.com", role: "EDITOR" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("POST invite 403 EDITOR", async () => {
    mockGetSessionUser.mockResolvedValue(editorUser());
    const res = await teamInvite(
      new NextRequest("http://localhost/api/admin/team", {
        method: "POST",
        body: JSON.stringify({ email: "a@b.com", role: "EDITOR" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(403);
  });

  it("POST invite 400 invalid body", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    const res = await teamInvite(
      new NextRequest("http://localhost/api/admin/team", {
        method: "POST",
        body: JSON.stringify({ email: "bad", role: "EDITOR" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });

  it("POST invite 201", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.inviteMember.mockResolvedValue({
      ok: true,
      invite: { id: "inv-1" },
    });
    const res = await teamInvite(
      new NextRequest("http://localhost/api/admin/team", {
        method: "POST",
        body: JSON.stringify({ email: "new@b.com", role: "EDITOR" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(201);
  });
});

describe("/api/admin/team/[id]", () => {
  beforeEach(() => {
    mockGetSessionUser.mockReset();
    mockTeam.updateMemberRole.mockReset();
    mockTeam.deactivateMember.mockReset();
    mockTeam.reactivateMember.mockReset();
    mockTeam.getMemberById.mockReset();
  });

  it("PATCH role 401", async () => {
    mockGetSessionUser.mockResolvedValue(null);
    const res = await memberPatch(
      new NextRequest("http://localhost/api/admin/team/x", {
        method: "PATCH",
        body: JSON.stringify({ role: "ADMIN" }),
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(401);
  });

  it("PATCH role 403 EDITOR", async () => {
    mockGetSessionUser.mockResolvedValue(editorUser());
    const res = await memberPatch(
      new NextRequest("http://localhost/api/admin/team/x", {
        method: "PATCH",
        body: JSON.stringify({ role: "ADMIN" }),
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(403);
  });

  it("PATCH role 400 self", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.updateMemberRole.mockResolvedValue({
      ok: false,
      message: "Öz rolunuzu buradan dəyişə bilməzsiniz",
    });
    const res = await memberPatch(
      new NextRequest("http://localhost/api/admin/team/super-1", {
        method: "PATCH",
        body: JSON.stringify({ role: "ADMIN" }),
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "super-1" } },
    );
    expect(res.status).toBe(400);
  });

  it("PATCH role 200", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.updateMemberRole.mockResolvedValue({ ok: true, user: superUser() });
    mockTeam.getMemberById.mockResolvedValue(superUser());
    const res = await memberPatch(
      new NextRequest("http://localhost/api/admin/team/other", {
        method: "PATCH",
        body: JSON.stringify({ role: "ADMIN" }),
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "other" } },
    );
    expect(res.status).toBe(200);
  });

  it("PATCH deactivate 400 last super", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.deactivateMember.mockResolvedValue({
      ok: false,
      message: "Son aktiv SUPER_ADMIN deaktiv edilə bilməz",
    });
    const res = await memberPatch(
      new NextRequest("http://localhost/api/admin/team/other", {
        method: "PATCH",
        body: JSON.stringify({ isActive: false }),
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "other" } },
    );
    expect(res.status).toBe(400);
  });

  it("PATCH deactivate 200", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.deactivateMember.mockResolvedValue({ ok: true });
    mockTeam.getMemberById.mockResolvedValue(superUser());
    const res = await memberPatch(
      new NextRequest("http://localhost/api/admin/team/other", {
        method: "PATCH",
        body: JSON.stringify({ isActive: false }),
        headers: { "content-type": "application/json" },
      }),
      { params: { id: "other" } },
    );
    expect(res.status).toBe(200);
  });

  it("GET member 200", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.getMemberById.mockResolvedValue(superUser());
    const res = await memberGet(
      new NextRequest("http://localhost/api/admin/team/super-1"),
      { params: { id: "super-1" } },
    );
    expect(res.status).toBe(200);
  });
});

describe("/api/admin/team/invites", () => {
  beforeEach(() => mockGetSessionUser.mockReset());

  it("GET invites 403 editor", async () => {
    mockGetSessionUser.mockResolvedValue(editorUser());
    const res = await invitesList(new NextRequest("http://localhost/api/admin/team/invites"));
    expect(res.status).toBe(403);
  });
});

describe("/api/admin/team/invites/[id]/resend", () => {
  beforeEach(() => {
    mockGetSessionUser.mockReset();
    mockTeam.resendInvite.mockReset();
  });

  it("POST resend 200", async () => {
    mockGetSessionUser.mockResolvedValue(superUser());
    mockTeam.resendInvite.mockResolvedValue({ ok: true });
    const res = await resend(
      new NextRequest("http://localhost/api/admin/team/invites/x/resend", {
        method: "POST",
      }),
      { params: { id: "x" } },
    );
    expect(res.status).toBe(200);
  });
});

describe("/api/auth/invite/[token]", () => {
  beforeEach(() => {
    mockTeam.inspectInviteToken.mockReset();
    mockTeam.acceptInvite.mockReset();
  });

  it("GET 404 invalid token", async () => {
    mockTeam.inspectInviteToken.mockResolvedValue({ found: false });
    const res = await pubInvite(
      new NextRequest("http://localhost/api/auth/invite/bad"),
      { params: { token: "bad" } },
    );
    expect(res.status).toBe(404);
  });

  it("GET 200 valid", async () => {
    mockTeam.inspectInviteToken.mockResolvedValue({
      found: true,
      valid: true,
      email: "e@e.com",
      role: "EDITOR",
      expired: false,
      used: false,
      inviterName: "Boss",
    });
    const res = await pubInvite(
      new NextRequest("http://localhost/api/auth/invite/tok"),
      { params: { token: "tok" } },
    );
    expect(res.status).toBe(200);
  });

  it("POST accept 400 expired", async () => {
    mockTeam.acceptInvite.mockResolvedValue({
      ok: false,
      code: "expired",
      message: "exp",
    });
    const res = await acceptInvite(
      new NextRequest("http://localhost/api/auth/invite/tok", {
        method: "POST",
        body: JSON.stringify({
          displayName: "A",
          password: "12345678",
          confirmPassword: "12345678",
        }),
        headers: { "content-type": "application/json" },
      }),
      { params: { token: "tok" } },
    );
    expect(res.status).toBe(400);
  });

  it("POST accept 201", async () => {
    mockTeam.acceptInvite.mockResolvedValue({
      ok: true,
      user: superUser(),
    });
    const res = await acceptInvite(
      new NextRequest("http://localhost/api/auth/invite/tok", {
        method: "POST",
        body: JSON.stringify({
          displayName: "A",
          password: "12345678",
          confirmPassword: "12345678",
        }),
        headers: { "content-type": "application/json" },
      }),
      { params: { token: "tok" } },
    );
    expect(res.status).toBe(201);
  });
});
