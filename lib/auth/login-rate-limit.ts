// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Brute-force protection for `/api/admin/login` without Redis (Phase 1 — single-node in-memory store).
// ⚡ WHY THIS APPROACH: Simple sliding window per IP; clears on successful login.
// 🔄 ALTERNATIVES: Upstash Redis + rate limiter (better for serverless scale); `@upstash/ratelimit` (rejected here: extra infra).
// ⚠️  TRADEOFFS: Resets on cold start; per-instance on multi-node (attacker could rotate instances) — document for Phase 2.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

type Entry = { count: number; windowStart: number };

const attempts = new Map<string, Entry>();

/**
 * @description Records a failed login attempt for an IP and returns whether the client should be blocked.
 * @security Slows credential stuffing and online brute force against the admin account.
 * @throws {Error} Never.
 */
export function registerFailedLoginAttempt(
  ip: string
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const cur = attempts.get(ip);

  if (!cur || now - cur.windowStart > WINDOW_MS) {
    attempts.set(ip, { count: 1, windowStart: now });
    return { ok: true };
  }

  if (cur.count >= MAX_FAILED_ATTEMPTS) {
    const retryAfterSec = Math.ceil(
      (WINDOW_MS - (now - cur.windowStart)) / 1000
    );
    return { ok: false, retryAfterSec: Math.max(1, retryAfterSec) };
  }

  cur.count += 1;
  return { ok: true };
}

/**
 * @description Clears failed-attempt state after a successful login (same IP should not stay penalized).
 * @security Prevents accidental lockout of legitimate admins after one typo streak then correct password.
 */
export function clearLoginAttempts(ip: string): void {
  attempts.delete(ip);
}

/**
 * @description Test helper — resets in-memory map between Vitest cases.
 * @security Not used in production routes; exported only for tests.
 */
export function __resetLoginRateLimitForTests(): void {
  attempts.clear();
}
