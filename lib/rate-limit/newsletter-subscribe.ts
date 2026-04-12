/**
 * @file newsletter-subscribe.ts
 * @description In-memory sliding-window rate limiter for public newsletter subscribe (3 requests / hour / IP).
 *
 * WHY: Same footprint as contact submissions — cheap, no Redis dependency for portfolio scale.
 * HOW: Map keyed by IP → `{ count, windowEnd }`; window resets after expiry.
 * ALTERNATIVES: Upstash Redis (rejected: extra infra for this route).
 *
 * @dependencies none
 * @sideEffects in-memory Map growth (bounded by distinct IPs in window)
 */

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 3;

const buckets = new Map<string, { count: number; windowEnd: number }>();

export function allowNewsletterSubscribe(ip: string): boolean {
  const now = Date.now();
  const cur = buckets.get(ip);
  if (!cur || now > cur.windowEnd) {
    buckets.set(ip, { count: 1, windowEnd: now + WINDOW_MS });
    return true;
  }
  if (cur.count >= MAX_PER_WINDOW) return false;
  cur.count += 1;
  return true;
}
