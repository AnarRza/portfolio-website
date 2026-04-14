function pickNonEmpty(s: unknown): string | undefined {
  if (typeof s !== "string") return undefined;
  const t = s.trim();
  return t.length > 0 ? t : undefined;
}

/**
 * Normalize CMS fields that may be stored as a plain string or per-locale map.
 */
export function localizeField(
  field: string | Record<string, string> | undefined | null,
  locale: string,
  fallback = "",
): string {
  if (field == null) return fallback;
  if (typeof field === "string") return pickNonEmpty(field) ?? fallback;
  const map = field as Record<string, string>;
  const v =
    pickNonEmpty(map[locale]) ??
    pickNonEmpty(map.az) ??
    pickNonEmpty(map.en) ??
    pickNonEmpty(map.ru) ??
    fallback;
  return v;
}

/**
 * Roles may be a flat list or per-locale string arrays (`hero.roles` in SiteConfig).
 */
export function localizeRolesList(
  roles: string[] | Record<string, unknown> | undefined | null,
  locale: string,
): string[] {
  if (roles == null) return [];
  if (Array.isArray(roles)) {
    return roles
      .map((x) => (typeof x === "string" ? x.trim() : ""))
      .filter(Boolean);
  }
  if (typeof roles === "object") {
    const pick =
      roles[locale] ??
      roles.az ??
      roles.en ??
      roles.ru;
    if (Array.isArray(pick)) {
      return pick
        .map((x) => (typeof x === "string" ? x.trim() : ""))
        .filter(Boolean);
    }
  }
  return [];
}
