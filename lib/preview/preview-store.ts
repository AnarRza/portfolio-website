import { randomUUID } from "crypto";

/** Draft preview lives in server memory (not DB). Multi-instance serverless: not shared across workers. */
const TTL_MS = 15 * 60 * 1000;
const MAX_ENTRIES = 500;

export type PreviewSessionRecord = {
  section: string;
  data: unknown;
  expiresAt: number;
};

const store = new Map<string, PreviewSessionRecord>();

function prune(): void {
  const now = Date.now();
  for (const [k, v] of store.entries()) {
    if (v.expiresAt <= now) store.delete(k);
  }
  while (store.size > MAX_ENTRIES) {
    let oldest: { k: string; t: number } | null = null;
    for (const [k, v] of store.entries()) {
      if (!oldest || v.expiresAt < oldest.t) oldest = { k, t: v.expiresAt };
    }
    if (oldest) store.delete(oldest.k);
    else break;
  }
}

export function putPreviewSession(section: string, data: unknown): string {
  prune();
  const token = randomUUID();
  store.set(token, {
    section,
    data,
    expiresAt: Date.now() + TTL_MS,
  });
  return token;
}

export function getPreviewSession(token: string): PreviewSessionRecord | null {
  prune();
  const row = store.get(token);
  if (!row || row.expiresAt <= Date.now()) {
    store.delete(token);
    return null;
  }
  return row;
}

export function deletePreviewSession(token: string): boolean {
  prune();
  return store.delete(token);
}

/** @internal Tests */
export function __resetPreviewStoreForTests(): void {
  store.clear();
}
