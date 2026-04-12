/**
 * @file supabase-storage.ts
 * @description Server-side Supabase Storage helpers for the `media` public bucket.
 *
 * WHY: Routes must not call the SDK directly; uploads/deletes stay in one place for testing and policy.
 * HOW: `createClient` with service role → `storage.from("media").upload/remove/getPublicUrl`.
 * ALTERNATIVES: AWS S3 SDK (rejected: project targets Supabase per stack).
 *
 * @dependencies @supabase/supabase-js, @/lib/env
 * @sideEffects Network calls to Supabase Storage
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getEnv } from "@/lib/env";

const BUCKET = "media";

function requireConfig(): { url: string; serviceKey: string } {
  const e = getEnv();
  const url = e.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = e.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase Storage is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return { url, serviceKey };
}

function serviceClient(): SupabaseClient {
  const { url, serviceKey } = requireConfig();
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function isSupabaseStorageConfigured(): boolean {
  try {
    const e = getEnv();
    return !!(e.NEXT_PUBLIC_SUPABASE_URL && e.SUPABASE_SERVICE_ROLE_KEY);
  } catch {
    return false;
  }
}

export async function uploadToStorage(
  path: string,
  buffer: Buffer,
  mimeType: string,
  cacheControl = "public, max-age=31536000, immutable",
): Promise<void> {
  const client = serviceClient();
  const { error } = await client.storage.from(BUCKET).upload(path, buffer, {
    contentType: mimeType,
    upsert: false,
    cacheControl,
  });
  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteFromStorage(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const client = serviceClient();
  const { error } = await client.storage.from(BUCKET).remove(paths);
  if (error) {
    throw new Error(error.message);
  }
}

export function getPublicUrl(storagePath: string): string {
  const e = getEnv();
  const url = e.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required to build media public URLs.");
  }
  const base = url.replace(/\/$/, "");
  const encoded = storagePath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
  return `${base}/storage/v1/object/public/${BUCKET}/${encoded}`;
}
