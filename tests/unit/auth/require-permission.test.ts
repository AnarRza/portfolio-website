import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import type { AdminUser } from "@prisma/client";

const mockGetSessionUser = vi.fn();

vi.mock("@/lib/auth/session", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/session")>();
  return {
    ...actual,
    getSessionUser: (...args: unknown[]) => mockGetSessionUser(...args),
  };
});

import { requireRole } from "@/lib/auth/require-permission";

function stubUser(partial: Partial<AdminUser> & Pick<AdminUser, "role">): AdminUser {
  return {
    id: partial.id ?? "id-1",
    username: partial.username ?? "u",
    passwordHash: partial.passwordHash ?? "x",
    role: partial.role,
    email: partial.email ?? null,
    displayName: partial.displayName ?? null,
    avatarUrl: partial.avatarUrl ?? null,
    isActive: partial.isActive ?? true,
    lastLoginAt: partial.lastLoginAt ?? null,
    totpSecret: partial.totpSecret ?? null,
    totpEnabled: partial.totpEnabled ?? false,
    totpVerifiedAt: partial.totpVerifiedAt ?? null,
    backupCodes: partial.backupCodes ?? [],
    passwordResetToken: partial.passwordResetToken ?? null,
    passwordResetExpiry: partial.passwordResetExpiry ?? null,
    createdAt: partial.createdAt ?? new Date(),
    updatedAt: partial.updatedAt ?? new Date(),
  };
}

describe("requireRole", () => {
  beforeEach(() => mockGetSessionUser.mockReset());

  it("should block EDITOR when only SUPER_ADMIN may pass", async () => {
    mockGetSessionUser.mockResolvedValue(stubUser({ role: "EDITOR" }));
    const handler = requireRole("SUPER_ADMIN")(async () =>
      NextResponse.json({ ok: true }),
    );
    const res = await handler(new NextRequest("http://localhost/x"));
    expect(res.status).toBe(403);
  });
});
