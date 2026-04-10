import { describe, it, expect, beforeEach } from "vitest";
import {
  clearLoginAttempts,
  registerFailedLoginAttempt,
  __resetLoginRateLimitForTests,
} from "@/lib/auth/login-rate-limit";

describe("registerFailedLoginAttempt", () => {
  beforeEach(() => {
    __resetLoginRateLimitForTests();
  });

  it("should allow attempts under the cap", () => {
    // ARRANGE / ACT
    const r1 = registerFailedLoginAttempt("1.1.1.1");
    const r2 = registerFailedLoginAttempt("1.1.1.1");
    // ASSERT
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
  });

  it("should block after max failures until window conceptually resets", () => {
    const ip = "2.2.2.2";
    for (let i = 0; i < 5; i++) {
      expect(registerFailedLoginAttempt(ip).ok).toBe(true);
    }
    const blocked = registerFailedLoginAttempt(ip);
    expect(blocked.ok).toBe(false);
    if (blocked.ok === false) {
      expect(blocked.retryAfterSec).toBeGreaterThan(0);
    }
  });

  it("should clear state for an IP after clearLoginAttempts", () => {
    const ip = "3.3.3.3";
    for (let i = 0; i < 5; i++) registerFailedLoginAttempt(ip);
    expect(registerFailedLoginAttempt(ip).ok).toBe(false);
    clearLoginAttempts(ip);
    expect(registerFailedLoginAttempt(ip).ok).toBe(true);
  });
});
