// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Premium bento services/skills grid from `/api/skills` (public JSON).
// ⚡ DESIGN DECISION: First enabled skill (by `order`) = 2-col featured card; optional `badge` L10n per skill for CMS pill.
// ♿ ACCESSIBILITY: `section` + `aria-labelledby`; cards are `article`; wave divider is `aria-hidden`.
// 📱 MOBILE: Stacked cards; `md+` 3-column bento with `.bento-card-large` spanning 2 cols.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import Image from "next/image";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { cn } from "@/lib/cn";

type L = { az: string; en: string; ru: string };

interface Skill {
  id: number | string;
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

/** Default results badge when CMS does not provide one (Part 9). */
const RESULT_BADGE: Record<string, string> = {
  az: "Müştərilər üçün ortalama +127% trafik",
  en: "Avg. +127% traffic lift for clients",
  ru: "В среднем +127% трафика для клиентов",
};

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

function clampChars(s: string, max: number): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 2).trim()}…`;
}

function renderIcon(icon: string | undefined) {
  if (!icon) return null;
  const isUrl = icon.startsWith("/") || icon.startsWith("http");
  if (isUrl) {
    return (
      <Image
        src={icon}
        alt=""
        width={48}
        height={48}
        className="h-3/4 w-3/4 object-contain"
        unoptimized={icon.startsWith("http")}
      />
    );
  }
  return icon;
}

export default function Skills({ data }: { data: SkillsData | null }) {
  const locale = useLocale();
  const { ref: revealRef, isVisible: revealVisible } = useScrollReveal<HTMLDivElement>({
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px",
  });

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
  const resultsBadge = RESULT_BADGE[locale] ?? RESULT_BADGE.az;

  function featuredIconCircleBg(iconColor: string | undefined): string {
    const c = iconColor?.trim();
    if (c && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) return `${c}33`;
    return "color-mix(in srgb, var(--color-accent) 18%, transparent)";
  }

  const featuredIconBg = featured ? featuredIconCircleBg(featured.iconColor) : "";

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
        id="services"
        className="section-padding-x section-padding-y relative z-[2] -mt-px"
        aria-labelledby="skills-heading"
      >
        <div className="mx-auto max-w-6xl">
          <div
            ref={revealRef}
            className={cn("reveal-up", revealVisible && "visible")}
          >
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
                    className={cn(
                      "skills-bento-card group relative flex flex-col gap-8 overflow-hidden rounded-2xl border border-transparent bg-gradient-to-br from-white via-white to-[var(--color-accent-light)] p-8 shadow-sm transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--color-accent)_28%,transparent)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90 dark:shadow-none dark:hover:border-[color-mix(in_srgb,var(--color-accent)_35%,transparent)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.35)] md:flex-row md:items-stretch md:gap-10",
                      rest.length === 0 ? "md:col-span-3" : "bento-card-large",
                    )}
                  >
                    {loc(featured.badge, locale) ? (
                      <span className="absolute right-5 top-5 z-[1] rounded-full bg-[var(--ds-color-accent-muted)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                        {loc(featured.badge, locale)}
                      </span>
                    ) : null}
                    <div
                      className="flex size-16 shrink-0 items-center justify-center rounded-full text-[2.5rem] leading-none shadow-inner md:size-[4.5rem] md:text-[2.75rem]"
                      style={{
                        backgroundColor: featuredIconBg,
                        color: featured.iconColor || "var(--ds-color-accent)",
                      }}
                      aria-hidden
                    >
                      {renderIcon(featured.icon)}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col text-center md:text-left">
                      <h3 className="font-display text-[clamp(1.35rem,2.5vw,1.75rem)] font-bold leading-tight tracking-tight text-[var(--color-primary)] dark:text-white">
                        {loc(featured.title, locale)}
                      </h3>
                      {loc(featured.description, locale) ? (
                        <p className="mt-4 line-clamp-3 text-pretty text-base leading-relaxed text-[var(--color-text-muted)]">
                          {loc(featured.description, locale)}
                        </p>
                      ) : null}
                      <p className="mt-6 inline-flex w-fit max-w-full items-center rounded-full border border-[color-mix(in_srgb,var(--color-accent)_25%,transparent)] bg-white/80 px-4 py-2 text-sm font-semibold text-[var(--color-accent)] dark:bg-zinc-950/60 dark:text-[var(--ds-color-accent)]">
                        {resultsBadge}
                      </p>
                    </div>
                  </article>
                ) : null}

                {rest.map((skill) => (
                  <article
                    key={`${skill.id}-${skill.order}`}
                    className="skills-bento-card group relative flex flex-col items-center rounded-2xl border border-transparent bg-white p-6 text-center shadow-sm transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--color-accent)_32%,transparent)] hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] dark:bg-zinc-900 dark:shadow-none dark:hover:border-[color-mix(in_srgb,var(--color-accent)_38%,transparent)] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.35)] md:items-stretch"
                  >
                    {loc(skill.badge, locale) ? (
                      <span className="absolute right-3 top-3 z-[1] rounded-full bg-[var(--ds-color-accent-muted)] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--ds-color-accent)]">
                        {loc(skill.badge, locale)}
                      </span>
                    ) : null}
                    <div
                      className="skills-bento-icon-bounce mb-4 flex size-12 items-center justify-center rounded-xl text-[1.75rem] leading-none md:size-14 md:text-[2rem]"
                      style={{
                        backgroundColor:
                          skill.cardColor && skill.cardColor !== "#f8fafc"
                            ? skill.cardColor
                            : "var(--ds-color-accent-muted)",
                        color: skill.iconColor || "var(--ds-color-accent)",
                      }}
                      aria-hidden
                    >
                      {renderIcon(skill.icon)}
                    </div>
                    <h3 className="text-base font-bold text-[var(--color-primary)] dark:text-white md:text-lg">
                      {loc(skill.title, locale)}
                    </h3>
                    {loc(skill.description, locale) ? (
                      <p className="mt-2 line-clamp-3 text-sm text-[var(--color-text-muted)]">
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
