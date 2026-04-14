// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Map `configService.getHeroDocumentJson()` into author-card fields for blog pages (server-safe).
// ⚡ WHY THIS APPROACH: Duplicates minimal Hero social normalization without importing the client `Hero` bundle.
// 🔄 ALTERNATIVES: Public API route returning author DTO (rejected: extra hop); hardcoded author (rejected: marketing wants CMS hero).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { pickLocalizedString } from "@/lib/seo/json-ld";

type L = { az: string; en: string; ru: string };

export type HeroAuthorPublic = {
  name: string;
  bio: string;
  avatarUrl: string;
  social: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
  };
};

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

function normalizeSocial(raw: unknown): HeroAuthorPublic["social"] {
  if (!raw || typeof raw !== "object") return {};
  if (Array.isArray(raw)) {
    const out: Record<string, string> = {};
    for (const row of raw) {
      if (!row || typeof row !== "object") continue;
      const r = row as Record<string, unknown>;
      const p =
        typeof r.platform === "string" ? r.platform.toLowerCase() : "";
      const url = typeof r.url === "string" ? r.url : "";
      if (p && url && r.enabled !== false) out[p] = url;
    }
    return {
      github: out.github,
      linkedin: out.linkedin,
      twitter: out.twitter,
      instagram: out.instagram,
    };
  }
  const o = raw as Record<string, string>;
  return {
    github: o.github,
    linkedin: o.linkedin,
    twitter: o.twitter,
    instagram: o.instagram,
  };
}

/**
 * @description Best-effort author profile from hero config JSON (falls back when keys missing).
 */
export function parseHeroAuthorFromDoc(
  hero: Record<string, unknown>,
  locale: string,
): HeroAuthorPublic {
  const profile = hero.profile as Record<string, unknown> | undefined;
  const content = hero.content as { bio?: L } | undefined;
  const name =
    pickLocalizedString(profile?.name, locale).trim() || "Author";
  const bio = loc(content?.bio, locale);
  const avatarUrl =
    (typeof profile?.avatar === "string" && profile.avatar.trim()
      ? profile.avatar
      : typeof profile?.image === "string" && profile.image.trim()
        ? profile.image
        : "") || "";
  return {
    name,
    bio,
    avatarUrl,
    social: normalizeSocial(hero.socialMedia),
  };
}
