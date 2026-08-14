/**
 * @description Builds CV PDF payload from `SiteConfig` slices (hero + about + skills).
 */

import { configService } from "@/lib/services/config.service";
import { serviceRepository } from "@/lib/repositories/service.repository";

function loc(v: unknown, locale: string): string {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const r = v as Record<string, string>;
    return r[locale] ?? r.az ?? "";
  }
  return typeof v === "string" ? v : "";
}

export async function buildCvPdfPayload(locale: "az" | "en" | "ru"): Promise<{
  title: string;
  subtitle?: string;
  sections: { heading: string; body: string }[];
}> {
  const hero = await configService.getHeroDocumentJson();
  const profile = (hero?.profile as Record<string, unknown>) ?? {};
  const content = (hero?.content as Record<string, unknown>) ?? {};
  const name = typeof profile.name === "string" ? profile.name : "CV";
  const bio = loc(content.bio, locale);

  const timeline = (await configService.getConfigValue("about.timeline")) as unknown;
  const education = (await configService.getConfigValue("about.education")) as unknown;
  const skills = await serviceRepository.getServices(true);
  const certs = (await configService.getConfigValue("about.certifications")) as unknown;
  const langs = (await configService.getConfigValue("about.languages")) as unknown;
  const projects = (await configService.getConfigValue("projects.items")) as unknown;

  const sections: { heading: string; body: string }[] = [];
  sections.push({ heading: "Bio", body: bio || "—" });

  if (Array.isArray(timeline)) {
    const lines = timeline
      .map((t: { title?: Record<string, string>; company?: string }) => {
        const title = t.title ? loc(t.title, locale) : "";
        return [title, t.company].filter(Boolean).join(" — ");
      })
      .filter(Boolean)
      .join("\n");
    if (lines) sections.push({ heading: "Experience", body: lines });
  }

  if (Array.isArray(education)) {
    const lines = education
      .map((e: { degree?: Record<string, string>; school?: string }) => {
        const d = e.degree ? loc(e.degree, locale) : "";
        return [d, e.school].filter(Boolean).join(" — ");
      })
      .filter(Boolean)
      .join("\n");
    if (lines) sections.push({ heading: "Education", body: lines });
  }

  if (Array.isArray(skills)) {
    const lines = skills
      .map((s) => {
        const title = locale === "ru" ? s.titleRu : locale === "en" ? s.titleEn : s.titleAz;
        return title || s.titleAz;
      })
      .filter(Boolean)
      .join(", ");
    if (lines) sections.push({ heading: "Skills", body: lines });
  }

  if (Array.isArray(certs)) {
    const lines = certs
      .map((c: { name?: string }) => c.name)
      .filter(Boolean)
      .join("\n");
    if (lines) sections.push({ heading: "Certifications", body: lines });
  }

  if (Array.isArray(langs)) {
    const lines = langs
      .map((l: { name?: string; level?: string }) => [l.name, l.level].filter(Boolean).join(" "))
      .filter(Boolean)
      .join("\n");
    if (lines) sections.push({ heading: "Languages", body: lines });
  }

  if (Array.isArray(projects)) {
    const lines = projects
      .map((p: { title?: string; url?: string }) => [p.title, p.url].filter(Boolean).join(" — "))
      .filter(Boolean)
      .join("\n");
    if (lines) sections.push({ heading: "Portfolio", body: lines });
  }

  return { title: `${name} — CV`, subtitle: undefined, sections };
}
