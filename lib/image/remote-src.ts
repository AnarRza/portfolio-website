/**
 * True when `src` is an absolute http(s) URL. Use as `unoptimized={isRemoteHttpSrc(src)}` on `next/image`
 * so arbitrary CMS / pasted URLs do not require `images.remotePatterns` for every hostname.
 */
export function isRemoteHttpSrc(src: string | undefined | null): boolean {
  if (!src?.trim()) return false;
  return /^https?:\/\//i.test(src.trim());
}
