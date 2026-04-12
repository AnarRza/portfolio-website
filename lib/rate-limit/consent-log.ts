/**
 * @file consent-log.ts
 * @description Sliding-window rate limit for public `/api/consent` (5 POSTs / hour / IP).
 *
 * WHY: Prevents consent endpoint abuse without Redis.
 * HOW: In-memory map keyed by IP with count + window end.
 * ALTERNATIVES: Shared Redis (rejected: portfolio scale).
 *
 * @dependencies none
 * @sideEffects bounded Map mutations
 */

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;

const buckets = new Map<string, { count: number; windowEnd: number }>();

export function allowConsentLog(ip: string): boolean {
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
