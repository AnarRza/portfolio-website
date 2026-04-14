type Entry = { value: unknown; expiresAt: number };

const store = new Map<string, Entry>();

function evictExpired(): void {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) store.delete(key);
  }
}

export const cache = {
  get(key: string): unknown {
    evictExpired();
    const e = store.get(key);
    if (!e || e.expiresAt <= Date.now()) { store.delete(key); return undefined; }
    return e.value;
  },
  set(key: string, value: unknown, ttlSeconds: number): void {
    store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  },
  has(key: string): boolean {
    evictExpired();
    const e = store.get(key);
    return Boolean(e && e.expiresAt > Date.now());
  },
  getTTL(key: string): number {
    const e = store.get(key);
    if (!e) return 0;
    return Math.max(0, Math.ceil((e.expiresAt - Date.now()) / 1000));
  },
  clear(): void { store.clear(); },
  /** Invalidate API cache entries whose storage key includes `needle` (e.g. `"/api/hero"`). */
  evictKeysContaining(needle: string): void {
    evictExpired();
    for (const k of [...store.keys()]) {
      if (k.includes(needle)) store.delete(k);
    }
  },
  getStats(): { size: number; memory: number } {
    evictExpired();
    return { size: store.size, memory: store.size * 128 };
  },
};
