const MAX_PER_UTC_DAY = 2;

const buckets = new Map<string, { day: string; count: number }>();

function utcDayString(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function allowTestimonialSubmit(ip: string): boolean {
  const day = utcDayString();
  const cur = buckets.get(ip);
  if (!cur || cur.day !== day) {
    buckets.set(ip, { day, count: 1 });
    return true;
  }
  if (cur.count >= MAX_PER_UTC_DAY) return false;
  cur.count += 1;
  return true;
}

/** Vitest-only reset to avoid order-dependent flakiness. */
export function __resetTestimonialSubmitRateLimitForTests(): void {
  buckets.clear();
}
