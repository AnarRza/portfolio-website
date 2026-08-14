

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;

type Entry = { count: number; windowStart: number };

const attempts = new Map<string, Entry>();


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


export function clearLoginAttempts(ip: string): void {
  attempts.delete(ip);
}


export function __resetLoginRateLimitForTests(): void {
  attempts.clear();
}
