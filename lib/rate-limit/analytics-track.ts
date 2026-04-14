

const WINDOW_MS = 60_000;
const MAX = 60;

type Bucket = { windowStart: number; count: number };

const buckets = new Map<string, Bucket>();

export function allowAnalyticsTrack(ip: string): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const cur = buckets.get(ip);
  if (!cur || now - cur.windowStart > WINDOW_MS) {
    buckets.set(ip, { windowStart: now, count: 1 });
    return { ok: true };
  }
  if (cur.count >= MAX) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - cur.windowStart)) / 1000),
    );
    return { ok: false, retryAfterSec };
  }
  cur.count += 1;
  return { ok: true };
}

/** @internal Vitest */
export function __resetAnalyticsTrackLimitForTests(): void {
  buckets.clear();
}
