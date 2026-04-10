// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Premium bento services/skills grid from `/api/skills` (public JSON).
// ⚡ DESIGN DECISION: First enabled skill (by `order`) = 2-col featured card; optional `badge` L10n per skill for CMS pill.
// ♿ ACCESSIBILITY: `section` + `aria-labelledby`; cards are `article`; wave divider is `aria-hidden`.
// 📱 MOBILE: Stacked cards; `md+` 3-column bento with `.bento-card-large` spanning 2 cols.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az: string; en: string; ru: string };

interface Skill {
  id: number;
  title: L;
  description: L;
  icon: string;
  iconColor: string;
  cardColor: string;
  enabled: boolean;
  order: number;
  /** Optional pill label (e.g. “CMS”) — show when admin sets it */
  badge?: L;
}

interface SkillsData {
  title?: L;
  /** Small caps overline, e.g. “XİDMƏTLƏR” */
  overline?: L;
  /** Main H2 (defaults per locale if omitted) */
  heading?: L;
  /** Short subtitle (clamped in UI ~60 chars) */
  subtitle?: L;
  skills?: Skill[];
}

const SECTION_DEFAULTS: Record<
  string,
  { overline: string; heading: string; subtitle: string }
> = {
  az: {
    overline: "XİDMƏTLƏR",
    heading: "Nə edə bilərəm?",
    subtitle: "Strategiya, texnologiya və ölçülən nəticələr bir yerdə.",
  },
  en: {
    overline: "SERVICES",
    heading: "What I can do for you",
    subtitle: "Strategy, engineering, and measurable outcomes.",
  },
  ru: {
    overline: "УСЛУГИ",
    heading: "Чем я могу помочь",
    subtitle: "Стратегия, разработка и измеримый результат.",
  },
};

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

function clampChars(s: string, max: number): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trim()}…`;
}

export default function Skills() {
  const locale = useLocale();
  const [data, setData] = useState<SkillsData | null>(null);
  const revealRef = useScrollReveal<HTMLDivElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  });

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: SkillsData | null) => {
        if (d) setData(d);
      })
      .catch(() => {});
  }, []);

  const skills =
    data?.skills?.filter((s) => s.enabled).sort((a, b) => a.order - b.order) ??
    [];

  const featured = skills[0];
  const rest = skills.slice(1);

  const def = SECTION_DEFAULTS[locale] ?? SECTION_DEFAULTS.az;
  const overline = loc(data?.overline, locale) || def.overline;
  const heading =
    loc(data?.heading, locale) || loc(data?.title, locale) || def.heading;
  const subtitleRaw = loc(data?.subtitle, locale) || def.subtitle;
  const subtitle = clampChars(subtitleRaw, 60);

  return (
    <div className="relative bg-white dark:bg-zinc-950">
      <div
        className="section-wave pointer-events-none relative z-[1] -mt-[4.5rem] sm:-mt-20 md:-mt-24"
        aria-hidden
      >
        <svg
          className="h-14 w-full sm:h-16 md:h-20"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z"
            className="fill-white dark:fill-zinc-950"
          />
        </svg>
      </div>

      <section
        id="skills"
        className="section-padding-x section-padding-y relative z-[2] -mt-px"
        aria-labelledby="skills-heading"
      >
        <div className="mx-auto max-w-6xl">
          <div ref={revealRef} className="reveal">
            <header className="mx-auto mb-12 max-w-3xl text-center md:mb-16 md:text-left">
              <p className="marketing-overline mb-3">{overline}</p>
              <h2
                id="skills-heading"
                className="marketing-section-h2 mb-4 text-balance"
              >
                {heading}
              </h2>
              <p className="text-base text-[var(--color-text-muted)] md:text-lg">
                {subtitle}
              </p>
            </header>

            {skills.length === 0 ? (
              <p className="text-center text-[var(--color-text-muted)]">
                Admin paneldən bacarıqları əlavə edin.
              </p>
            ) : (
              <div className="bento-grid">
                {featured ? (
                  <article
                    className={`mi-card-interactive relative flex flex-col gap-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-zinc-900 md:flex-row md:items-start md:gap-8 md:p-8 ${rest.length === 0 ? "md:col-span-3" : "bento-card-large"}`}
                  >
                    {loc(featured.badge, locale) ? (
                      <span className="absolute right-4 top-4 rounded-full bg-[var(--ds-color-accent-muted)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ds-color-accent)]">
                        {loc(featured.badge, locale)}
                      </span>
                    ) : null}
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] text-[2rem] leading-none dark:border-slate-600 md:h-[3.5rem] md:w-[3.5rem] md:text-[2.5rem]"
                      style={{ color: featured.iconColor || "var(--ds-color-accent)" }}
                      aria-hidden
                    >
                      {featured.icon}
                    </div>
                    <div className="min-w-0 flex-1 text-center md:text-left">
                      <h3 className="text-xl font-bold text-[var(--color-primary)] dark:text-white md:text-2xl">
                        {loc(featured.title, locale)}
                      </h3>
                      {loc(featured.description, locale) ? (
                        <p className="mt-3 text-pretty text-sm leading-relaxed text-[var(--color-text-muted)] md:text-base">
                          {loc(featured.description, locale)}
                        </p>
                      ) : null}
                    </div>
                  </article>
                ) : null}

                {rest.map((skill) => (
                  <article
                    key={skill.id}
                    className="mi-card-interactive relative flex flex-col items-center rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm dark:border-slate-700 dark:bg-zinc-900 md:items-stretch md:p-6"
                  >
                    {loc(skill.badge, locale) ? (
                      <span className="absolute right-3 top-3 rounded-full bg-[var(--ds-color-accent-muted)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--ds-color-accent)]">
                        {loc(skill.badge, locale)}
                      </span>
                    ) : null}
                    <div
                      className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-[1.75rem] leading-none md:h-14 md:w-14 md:text-[2rem]"
                      style={{
                        backgroundColor: skill.cardColor || "#f8fafc",
                        color: skill.iconColor || "var(--ds-color-accent)",
                      }}
                      aria-hidden
                    >
                      {skill.icon}
                    </div>
                    <h3 className="text-sm font-bold text-[var(--color-primary)] dark:text-white md:text-base">
                      {loc(skill.title, locale)}
                    </h3>
                    {loc(skill.description, locale) ? (
                      <p className="mt-2 line-clamp-3 text-xs text-[var(--color-text-muted)] md:text-sm">
                        {loc(skill.description, locale)}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
