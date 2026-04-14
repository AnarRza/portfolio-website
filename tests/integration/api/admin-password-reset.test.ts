import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const hoisted = vi.hoisted(() => ({
  logAction: vi.fn(),
  findByEmail: vi.fn(),
  setPasswordResetToken: vi.fn(),
  findActiveByPasswordResetToken: vi.fn(),
  finalizePasswordReset: vi.fn(),
  sendEmail: vi.fn(),
  bcryptHash: vi.fn(),
}));

vi.mock("@/lib/audit/log", () => ({
  logAction: (...a: unknown[]) => hoisted.logAction(...a),
}));

vi.mock("@/lib/repositories/admin-user.repository", () => ({
  adminUserRepository: {
    findByEmail: (...a: unknown[]) => hoisted.findByEmail(...a),
    setPasswordResetToken: (...a: unknown[]) => hoisted.setPasswordResetToken(...a),
    findActiveByPasswordResetToken: (...a: unknown[]) =>
      hoisted.findActiveByPasswordResetToken(...a),
    finalizePasswordReset: (...a: unknown[]) =>
      hoisted.finalizePasswordReset(...a),
  },
}));

vi.mock("@/lib/email", () => ({
  sendEmail: (...a: unknown[]) => hoisted.sendEmail(...a),
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: (...a: unknown[]) => hoisted.bcryptHash(...a),
  },
}));

import { POST as forgotPost } from "@/app/api/admin/auth/forgot-password/route";
import { POST as resetPost } from "@/app/api/admin/auth/reset-password/route";
import { AuditAction } from "@/lib/audit/actions";

describe("admin password reset API", () => {
  beforeEach(() => {
    hoisted.logAction.mockClear();
    hoisted.findByEmail.mockReset();
    hoisted.setPasswordResetToken.mockReset();
    hoisted.findActiveByPasswordResetToken.mockReset();
    hoisted.finalizePasswordReset.mockReset();
    hoisted.sendEmail.mockReset();
    hoisted.bcryptHash.mockReset();
  });

  it("POST forgot-password returns 200 when email unknown", async () => {
    hoisted.findByEmail.mockResolvedValue(null);
    const res = await forgotPost(
      new NextRequest("http://localhost/api/admin/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: "noone@example.com", locale: "az" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(200);
    expect(hoisted.sendEmail).not.toHaveBeenCalled();
  });

  it("POST forgot-password sets token and sends email for active user", async () => {
    hoisted.findByEmail.mockResolvedValue({
      id: "u1",
      email: "owner@example.com",
      isActive: true,
    });
    hoisted.setPasswordResetToken.mockResolvedValue({});
    hoisted.sendEmail.mockResolvedValue(true);

    const res = await forgotPost(
      new NextRequest("http://localhost/api/admin/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: "owner@example.com", locale: "en" }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(200);
    expect(hoisted.setPasswordResetToken).toHaveBeenCalled();
    const [, token] = hoisted.setPasswordResetToken.mock.calls[0] as [
      string,
      string,
      Date,
    ];
    expect(token.length).toBeGreaterThan(40);
    expect(hoisted.sendEmail).toHaveBeenCalled();
    const payload = hoisted.sendEmail.mock.calls[0][0] as { to: string; html: string };
    expect(payload.to).toBe("owner@example.com");
    expect(payload.html).toContain("Şifrəni Sıfırla");
    expect(payload.html).toContain("/en/admin/reset-password?token=");
  });

  it("POST reset-password returns 400 for bad token", async () => {
    hoisted.findActiveByPasswordResetToken.mockResolvedValue(null);
    const res = await resetPost(
      new NextRequest("http://localhost/api/admin/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token: "bad",
          newPassword: "GoodPass1",
          confirmPassword: "GoodPass1",
        }),
        headers: { "content-type": "application/json", "x-forwarded-for": "1.1.1.1" },
      }),
    );
    expect(res.status).toBe(400);
    expect(hoisted.finalizePasswordReset).not.toHaveBeenCalled();
  });

  it("POST reset-password hashes, clears token, audits", async () => {
    hoisted.findActiveByPasswordResetToken.mockResolvedValue({
      id: "u1",
      username: "admin",
    });
    hoisted.bcryptHash.mockResolvedValue("hashed!");
    hoisted.finalizePasswordReset.mockResolvedValue({});

    const res = await resetPost(
      new NextRequest("http://localhost/api/admin/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token: "tok",
          newPassword: "GoodPass1",
          confirmPassword: "GoodPass1",
        }),
        headers: { "content-type": "application/json", "x-forwarded-for": "1.1.1.1" },
      }),
    );
    expect(res.status).toBe(200);
    expect(hoisted.bcryptHash).toHaveBeenCalledWith("GoodPass1", 12);
    expect(hoisted.finalizePasswordReset).toHaveBeenCalledWith("u1", "hashed!");
    expect(hoisted.logAction).toHaveBeenCalledWith(
      "u1",
      AuditAction.AUTH_PASSWORD_RESET,
      "u1",
      undefined,
      undefined,
      "1.1.1.1",
    );
  });

  it("POST reset-password returns 400 when passwords mismatch", async () => {
    const res = await resetPost(
      new NextRequest("http://localhost/api/admin/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          token: "tok",
          newPassword: "GoodPass1",
          confirmPassword: "Other1",
        }),
        headers: { "content-type": "application/json" },
      }),
    );
    expect(res.status).toBe(400);
  });
});
