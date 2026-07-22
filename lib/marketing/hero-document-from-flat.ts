/**
 * Pure helpers: merge flat Ana səhifə hero admin keys into `profile` / `content`
 * (same shape as DB `hero.profile`, `hero.content` and public `HeroData`).
 */

export function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

type HeroLocaleStrings = { az: string; en: string; ru: string };

export function asHeroLocaleStrings(v: unknown): HeroLocaleStrings {
  if (typeof v === "string") {
    const t = v.trim();
    return { az: t, en: t, ru: t };
  }
  if (!isRecord(v)) return { az: "", en: "", ru: "" };
  return {
    az: typeof v.az === "string" ? v.az : "",
    en: typeof v.en === "string" ? v.en : "",
    ru: typeof v.ru === "string" ? v.ru : "",
  };
}

export function hasAnyLocale(s: HeroLocaleStrings): boolean {
  return Boolean(s.az.trim() || s.en.trim() || s.ru.trim());
}

type ParsedCta = { label: unknown; url: string; style: string };

/**
 * Reads flat + nested keys from a merged hero document and returns canonical profile/content objects.
 */
export function rebuildHeroProfileContentFromDoc(doc: Record<string, unknown>): {
  profile: Record<string, unknown>;
  content: Record<string, unknown>;
} {
  const existingProfile = isRecord(doc.profile) ? { ...doc.profile } : {};
  const existingContent = isRecord(doc.content) ? { ...doc.content } : {};

  const nameL = asHeroLocaleStrings(doc.name);
  const photo = typeof doc.photo === "string" ? doc.photo.trim() : "";

  const statsRaw = Array.isArray(doc.stats) ? doc.stats : [];
  const statValue = (idx: number): number | undefined => {
    const row = statsRaw[idx];
    if (!isRecord(row)) return undefined;
    const n =
      typeof row.value === "number"
        ? row.value
        : Number.parseInt(String(row.value ?? ""), 10);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
  };
  const yearsExperience = statValue(0);
  const projectsCompleted = statValue(1);

  const newProfile: Record<string, unknown> = { ...existingProfile };
  if (hasAnyLocale(nameL)) newProfile.name = nameL;
  if (photo) {
    newProfile.avatar = photo;
    newProfile.image = photo;
  }
  if (yearsExperience !== undefined) newProfile.yearsExperience = yearsExperience;
  if (projectsCompleted !== undefined)
    newProfile.projectsCompleted = projectsCompleted;

  const bioL = asHeroLocaleStrings(doc.bio);
  const rolesRaw = doc.roles;
  let titleFromRole = "";
  if (Array.isArray(rolesRaw)) {
    titleFromRole = rolesRaw.find((x) => typeof x === "string" && x.trim())?.trim() ?? "";
  } else if (isRecord(rolesRaw) && Array.isArray(rolesRaw.az)) {
    titleFromRole = rolesRaw.az.find((x) => typeof x === "string" && x.trim())?.trim() ?? "";
  }

  const ctaRows = Array.isArray(doc.cta) ? doc.cta : [];
  const parsedCtas: ParsedCta[] = ctaRows.map((row) => {
    if (!isRecord(row)) {
      return { label: undefined, url: "", style: "primary" };
    }
    const styleRaw = row.style;
    const style =
      styleRaw === "secondary" || styleRaw === "ghost" ? styleRaw : "primary";
    return {
      label: row.label,
      url: typeof row.url === "string" ? row.url : "",
      style,
    };
  });
  const primaryCta =
    parsedCtas.find((c) => c.style === "primary") ?? parsedCtas[0];
  const secondaryCta =
    parsedCtas.find((c) => c.style === "secondary" || c.style === "ghost") ??
    parsedCtas[1];

  const newContent: Record<string, unknown> = { ...existingContent };
  if (hasAnyLocale(bioL)) newContent.bio = bioL;
  if (titleFromRole) {
    newContent.title = {
      az: titleFromRole,
      en: titleFromRole,
      ru: titleFromRole,
    };
  }
  if (primaryCta) {
    const lab = asHeroLocaleStrings(primaryCta.label);
    if (hasAnyLocale(lab)) {
      newContent.ctaPrimary = lab;
    } else {
      newContent.ctaPrimary = { az: "", en: "", ru: "" };
    }
    newContent.ctaPrimaryUrl = primaryCta.url.trim() || "";
  } else {
    newContent.ctaPrimary = { az: "", en: "", ru: "" };
    newContent.ctaPrimaryUrl = "";
  }
  
  if (secondaryCta) {
    const lab = asHeroLocaleStrings(secondaryCta.label);
    if (hasAnyLocale(lab)) {
      newContent.ctaSecondary = lab;
    } else {
      newContent.ctaSecondary = { az: "", en: "", ru: "" };
    }
    newContent.ctaSecondaryUrl = secondaryCta.url.trim() || "";
  } else {
    newContent.ctaSecondary = { az: "", en: "", ru: "" };
    newContent.ctaSecondaryUrl = "";
  }

  return { profile: newProfile, content: newContent };
}
