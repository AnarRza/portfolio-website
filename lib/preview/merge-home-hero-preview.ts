import type { HeroData } from "@/components/sections/Hero";
import { rebuildHeroProfileContentFromDoc } from "@/lib/marketing/hero-document-from-flat";

/**
 * Overlay flat Ana səhifə hero form payload onto DB hero document and return `HeroData` for SSR preview.
 */
export function buildHeroDataForHomePreview(
  baseDoc: Record<string, unknown>,
  flatOverride: Record<string, unknown>,
): HeroData {
  const merged: Record<string, unknown> = { ...baseDoc, ...flatOverride };
  const { profile, content } = rebuildHeroProfileContentFromDoc(merged);
  return {
    ...merged,
    profile,
    content,
  } as HeroData;
}
