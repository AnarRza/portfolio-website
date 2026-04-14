

import type { HeroData } from "@/lib/marketing/hero-types";
import { configService } from "@/lib/services/config.service";

export type LocalizedTriple = { az: string; en: string; ru: string };

export type HeroAvailabilityStatus = "open" | "busy" | "closed";

export type HeroAvailabilityResolved = {
  status: HeroAvailabilityStatus;
  text: LocalizedTriple;
};

export type HeroStatItem = {
  value: number;
  label: LocalizedTriple;
  suffix: string;
};

export type HeroCtaItem = {
  label: LocalizedTriple;
  url: string;
  style: "primary" | "secondary" | "ghost";
};

export type HeroFloatingCard = {
  icon: string;
  value: string;
  label: string;
  color?: string;
};

export type ResolvedHomeHeroModel = {
  availability: HeroAvailabilityResolved;
  name: LocalizedTriple;
  roles: string[];
  bio: LocalizedTriple;
  stats: HeroStatItem[];
  photoUrl: string;
  ctas: HeroCtaItem[];
  floatingCards: HeroFloatingCard[];
  legacy: HeroData | null;
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function asLocalized(v: unknown, fallback: string): LocalizedTriple {
  if (!isRecord(v)) {
    return { az: fallback, en: fallback, ru: fallback };
  }
  const az = typeof v.az === "string" ? v.az : fallback;
  const en = typeof v.en === "string" ? v.en : az;
  const ru = typeof v.ru === "string" ? v.ru : az;
  return { az, en, ru };
}

function asAvailability(v: unknown): HeroAvailabilityResolved | null {
  if (!isRecord(v)) return null;
  const st = v.status;
  const status: HeroAvailabilityStatus =
    st === "busy" || st === "closed" ? st : "open";
  return {
    status,
    text: asLocalized(v.text, ""),
  };
}

function locFromLegacyContent(
  content: HeroData["content"],
  localeKey: "title" | "subtitle" | "bio",
): string {
  const block = content?.[localeKey];
  if (!block) return "";
  return String(block.az ?? block.en ?? block.ru ?? "").trim();
}

function buildLegacyAsLocalized(
  legacy: HeroData | null,
  field: "name" | "bio",
): LocalizedTriple {
  if (!legacy?.profile?.name && field === "name") {
    return { az: "", en: "", ru: "" };
  }
  const name = legacy?.profile?.name?.trim() ?? "";
  if (field === "name") {
    return { az: name, en: name, ru: name };
  }
  const bio = legacy?.content?.bio;
  if (bio && typeof bio === "object") {
    return {
      az: String(bio.az ?? "").trim(),
      en: String(bio.en ?? bio.az ?? "").trim(),
      ru: String(bio.ru ?? bio.az ?? "").trim(),
    };
  }
  const sub = legacy?.content?.subtitle;
  if (sub && typeof sub === "object") {
    return {
      az: String(sub.az ?? "").trim(),
      en: String(sub.en ?? sub.az ?? "").trim(),
      ru: String(sub.ru ?? sub.az ?? "").trim(),
    };
  }
  return { az: "", en: "", ru: "" };
}

function defaultAvailability(): HeroAvailabilityResolved {
  return {
    status: "open",
    text: {
      az: "Açıq işə hazıram",
      en: "Open to work",
      ru: "Открыт к предложениям",
    },
  };
}

function defaultRoles(legacy: HeroData | null): string[] {
  const t = locFromLegacyContent(legacy?.content, "title");
  const base =
    t.length > 0
      ? [t]
      : [
          "SEO Eksperti",
          "Content Strateqi",
          "Marketing mütəxəssisi",
        ];
  return base;
}

function defaultStats(legacy: HeroData | null): HeroStatItem[] {
  const exp =
    legacy?.profile?.yearsExperience && legacy.profile.yearsExperience > 0
      ? legacy.profile.yearsExperience
      : 5;
  const proj =
    legacy?.profile?.projectsCompleted &&
    legacy.profile.projectsCompleted > 0
      ? legacy.profile.projectsCompleted
      : 30;
  return [
    {
      value: exp,
      suffix: "+",
      label: {
        az: "İl təcrübə",
        en: "Years experience",
        ru: "Лет опыта",
      },
    },
    {
      value: proj,
      suffix: "+",
      label: {
        az: "Layihə",
        en: "Projects",
        ru: "Проектов",
      },
    },
    {
      value: 100,
      suffix: "%",
      label: {
        az: "Müştəri razılığı",
        en: "Client satisfaction",
        ru: "Удовлетворённость",
      },
    },
  ];
}

function defaultCtas(legacy: HeroData | null, localePrefix: string): HeroCtaItem[] {
  const c = legacy?.content;
  return [
    {
      label: asLocalized(c?.ctaPrimary, "Layihələri gör"),
      url: c?.ctaPrimaryUrl?.trim() || `${localePrefix}/projects`,
      style: "primary",
    },
    {
      label: asLocalized(c?.ctaSecondary, "Əlaqə"),
      url: c?.ctaSecondaryUrl?.trim() || `${localePrefix}/contact`,
      style: "ghost",
    },
  ];
}

function defaultFloating(legacy: HeroData | null): HeroFloatingCard[] {
  const proj =
    legacy?.profile?.projectsCompleted &&
    legacy.profile.projectsCompleted > 0
      ? String(legacy.profile.projectsCompleted)
      : "30";
  return [
    { icon: "✓", value: `${proj}+`, label: "Layihə", color: "emerald" },
    { icon: "⭐", value: "5.0", label: "Reytinq", color: "amber" },
    { icon: "⚡", value: "24h", label: "Cavab", color: "violet" },
  ];
}

function parseStats(raw: unknown): HeroStatItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: HeroStatItem[] = [];
  for (const row of raw) {
    if (!isRecord(row)) continue;
    const value =
      typeof row.value === "number"
        ? row.value
        : Number.parseInt(String(row.value ?? "0"), 10);
    if (Number.isNaN(value)) continue;
    out.push({
      value,
      suffix: typeof row.suffix === "string" ? row.suffix : "",
      label: asLocalized(row.label, ""),
    });
  }
  return out.length ? out : null;
}

function parseCtas(raw: unknown, localePrefix: string): HeroCtaItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: HeroCtaItem[] = [];
  for (const row of raw) {
    if (!isRecord(row)) continue;
    const url = typeof row.url === "string" ? row.url.trim() : "";
    if (!url) continue;
    const styleRaw = row.style;
    const style: HeroCtaItem["style"] =
      styleRaw === "secondary" || styleRaw === "ghost" ? styleRaw : "primary";
    out.push({
      label: asLocalized(row.label, "Link"),
      url: url.startsWith("http") ? url : `${localePrefix}${url.startsWith("/") ? url : `/${url}`}`,
      style,
    });
  }
  return out.length ? out : null;
}

function parseFloating(raw: unknown): HeroFloatingCard[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: HeroFloatingCard[] = [];
  for (const row of raw) {
    if (!isRecord(row)) continue;
    out.push({
      icon: typeof row.icon === "string" ? row.icon : "◆",
      value: typeof row.value === "string" ? row.value : String(row.value ?? ""),
      label: typeof row.label === "string" ? row.label : "",
      color: typeof row.color === "string" ? row.color : undefined,
    });
  }
  return out.length ? out : null;
}

function parseRoles(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  const arr = raw
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter(Boolean);
  return arr.length ? arr : null;
}


export async function resolveHomeHeroModel(
  legacyDoc: Record<string, unknown>,
  localePrefix: string,
): Promise<ResolvedHomeHeroModel> {
  const legacy: HeroData | null =
    Object.keys(legacyDoc).length > 0 ? (legacyDoc as HeroData) : null;

  const [
    availabilityRaw,
    nameRaw,
    rolesRaw,
    bioRaw,
    statsRaw,
    photoRaw,
    ctaRaw,
    floatingRaw,
  ] = await Promise.all([
    configService.getConfigValue("hero.availability"),
    configService.getConfigValue("hero.name"),
    configService.getConfigValue("hero.roles"),
    configService.getConfigValue("hero.bio"),
    configService.getConfigValue("hero.stats"),
    configService.getConfigValue("hero.photo"),
    configService.getConfigValue("hero.cta"),
    configService.getConfigValue("hero.floatingCards"),
  ]);

  const availability =
    asAvailability(availabilityRaw) ?? defaultAvailability();

  const name =
    isRecord(nameRaw) && (nameRaw.az || nameRaw.en || nameRaw.ru)
      ? asLocalized(nameRaw, "")
      : buildLegacyAsLocalized(legacy, "name");

  const roles = parseRoles(rolesRaw) ?? defaultRoles(legacy);

  const bio =
    isRecord(bioRaw) && (bioRaw.az || bioRaw.en || bioRaw.ru)
      ? asLocalized(bioRaw, "")
      : buildLegacyAsLocalized(legacy, "bio");

  const stats = parseStats(statsRaw) ?? defaultStats(legacy);

  const legacyPhoto =
    (typeof legacy?.profile?.avatar === "string" &&
      legacy.profile.avatar.trim()) ||
    (typeof legacy?.profile?.image === "string" &&
      legacy.profile.image.trim()) ||
    "";
  const photoUrl =
    typeof photoRaw === "string" && photoRaw.trim().length > 0
      ? photoRaw.trim()
      : legacyPhoto;

  const ctas = parseCtas(ctaRaw, localePrefix) ?? defaultCtas(legacy, localePrefix);

  const floatingCards =
    parseFloating(floatingRaw) ?? defaultFloating(legacy);

  return {
    availability,
    name,
    roles,
    bio,
    stats,
    photoUrl,
    ctas,
    floatingCards,
    legacy,
  };
}
