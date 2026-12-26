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
