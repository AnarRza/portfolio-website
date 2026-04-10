// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: World-class above-the-fold hero — mesh orbs, glass badge, typewriter roles, proof stats, CTAs.
// ⚡ DESIGN DECISION: CSS-only stagger + orb/grid layers (GPU-friendly blur); typewriter via minimal intervals (no Framer).
// ♿ ACCESSIBILITY: `prefers-reduced-motion` skips typewriter; live region for role; labeled social + scroll link.
// 📱 MOBILE: 48px H1, stacked full-width CTAs, stats grid 2+1; `100vh` min-height.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import Link from "next/link";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

type L = { az: string; en: string; ru: string };

export type HeroData = {
  profile?: {
    name: string;
    yearsExperience?: number;
    projectsCompleted?: number;
  };
  content?: {
    title?: L;
    subtitle?: L;
    bio?: L;
    ctaPrimary?: L;
    ctaSecondary?: L;
    ctaPrimaryUrl?: string;
    ctaSecondaryUrl?: string;
  };
  socialMedia?: {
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

const ROLE_CYCLE: Record<string, string[]> = {
  az: ["Marketing Mütəxəssisi", "SEO Eksperti", "Web Developer"],
  en: ["Marketing Specialist", "SEO Expert", "Web Developer"],
  ru: ["Маркетолог", "SEO-эксперт", "Web-разработчик"],
};

const UI = {
  az: {
    badge: "Açıq işə hazıram",
    satisfaction: "Müştəri razılığı",
    ctaProjects: "Layihələri gör",
    ctaContact: "Əlaqə",
    scroll: "Layihələrə keç",
  },
  en: {
    badge: "Open to work",
    satisfaction: "Client satisfaction",
    ctaProjects: "View projects",
    ctaContact: "Contact me",
    scroll: "Scroll to projects",
  },
  ru: {
    badge: "Открыт к предложениям",
    satisfaction: "Удовлетворённость клиентов",
    ctaProjects: "Смотреть проекты",
    ctaContact: "Связаться",
    scroll: "К проектам",
  },
} as const;

function useTypewriterPhrases(
  locale: string,
  titleFromDb: string,
): string[] {
  return useMemo(() => {
    const base = ROLE_CYCLE[locale] ?? ROLE_CYCLE.az;
    const t = titleFromDb.trim();
    if (!t) return base;
    const rest = base.filter((x) => x.toLowerCase() !== t.toLowerCase());
    return [t, ...rest];
  }, [locale, titleFromDb]);
}

const TYPE_MS = 78;
const DELETE_MS = 42;
const HOLD_MS = 2400;

function useTypewriter(phrases: string[], enabled: boolean) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "deleting">("typing");
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setText(phrases[0] ?? "");
    }
  }, [enabled, phrases]);

  useEffect(() => {
    if (!enabled || phrases.length === 0) return;

    const full = phrases[idx % phrases.length];
    let id: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (text.length < full.length) {
        id = setTimeout(
          () => setText(full.slice(0, text.length + 1)),
          TYPE_MS,
        );
      } else {
        id = setTimeout(() => setPhase("deleting"), HOLD_MS);
      }
    } else if (text.length > 0) {
      id = setTimeout(
        () => setText(full.slice(0, text.length - 1)),
        DELETE_MS,
      );
    } else {
      setIdx((i) => (i + 1) % phrases.length);
      setPhase("typing");
    }

    return () => clearTimeout(id);
  }, [enabled, phrases, text, phase, idx]);

  return text;
}

export default function Hero({ initialData }: { initialData: HeroData | null }) {
  const locale = useLocale() as keyof typeof UI;
  const ui = UI[locale] ?? UI.az;
  const content = initialData?.content;
  const profile = initialData?.profile;
  const social = initialData?.socialMedia;

  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const fn = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const titleFromDb = loc(content?.title, locale);
  const phrases = useTypewriterPhrases(locale, titleFromDb);
  const typed = useTypewriter(phrases, !reduceMotion);
  const roleDisplay = reduceMotion ? titleFromDb || phrases[0] || "" : typed;

  const exp = profile?.yearsExperience && profile.yearsExperience > 0
    ? profile.yearsExperience
    : 5;
  const proj =
    profile?.projectsCompleted && profile.projectsCompleted > 0
      ? profile.projectsCompleted
      : 30;

  const secondaryHref =
    content?.ctaSecondaryUrl?.startsWith("/") === true
      ? `/${locale}${content.ctaSecondaryUrl}`
      : content?.ctaSecondaryUrl?.startsWith("http") === true
        ? content.ctaSecondaryUrl
        : `/${locale}/contact`;

  const primaryHref = content?.ctaPrimaryUrl || "#projects";

  const desc =
    loc(content?.bio, locale) || loc(content?.subtitle, locale) || "";

  return (
    <section
      id="hero"
      className="hero-premium relative isolate flex min-h-[100vh] flex-col overflow-hidden px-4 pb-28 pt-24 md:pb-32 md:pt-28"
      aria-labelledby="hero-heading"
    >
      <div className="hero-premium__blobs" aria-hidden>
        <div className="hero-premium__orb hero-premium__orb--1" />
        <div className="hero-premium__orb hero-premium__orb--2" />
        <div className="hero-premium__orb hero-premium__orb--3" />
        <div className="hero-premium__orb hero-premium__orb--4" />
      </div>
      <div className="hero-premium__grid" aria-hidden />

      <div className="relative z-10 mx-auto flex w-full max-w-[900px] flex-1 flex-col justify-center text-center">
        <div className="hero-premium-el hero-premium-el--badge mb-6">
          <div className="hero-premium-badge">
            <span
              className="hero-badge-dot size-2.5 shrink-0 rounded-full bg-emerald-500"
              aria-hidden
            />
            <span>{ui.badge}</span>
          </div>
        </div>

        <h1
          id="hero-heading"
          className="hero-premium-el hero-premium-el--h1 hero-premium-h1 mb-5"
        >
          {profile?.name || "—"}
        </h1>

        <p
          className="hero-premium-el hero-premium-el--role mb-5 min-h-[2rem] text-2xl font-bold text-[var(--ds-color-accent)] md:min-h-[2.25rem]"
          aria-live={reduceMotion ? undefined : "polite"}
        >
          <span>{roleDisplay}</span>
          {!reduceMotion ? (
            <span className="ml-0.5 inline-block w-2 animate-pulse font-light text-[var(--ds-color-accent)]">
              |
            </span>
          ) : null}
        </p>

        {desc ? (
          <p className="hero-premium-el hero-premium-el--desc mx-auto mb-10 line-clamp-2 max-w-2xl text-base text-[var(--ds-color-fg-muted)] md:text-lg">
            {desc}
          </p>
        ) : (
          <div className="hero-premium-el hero-premium-el--desc mb-10" />
        )}

        <div className="hero-premium-el hero-premium-el--stats mb-10 w-full">
          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-y-8 md:max-w-none md:grid-cols-3 md:gap-y-0">
            <div className="flex flex-col items-center border-r border-[var(--color-border)] px-2">
              <span className="text-3xl font-bold tabular-nums text-[var(--ds-color-fg)] md:text-4xl">
                {exp}+
              </span>
              <span className="mt-1 text-xs font-medium text-[var(--ds-color-fg-muted)] md:text-sm">
                {locale === "en"
                  ? "Years experience"
                  : locale === "ru"
                    ? "Лет опыта"
                    : "İl təcrübə"}
              </span>
            </div>
            <div className="flex flex-col items-center px-2 md:border-r md:border-[var(--color-border)]">
              <span className="text-3xl font-bold tabular-nums text-[var(--ds-color-fg)] md:text-4xl">
                {proj}+
              </span>
              <span className="mt-1 text-xs font-medium text-[var(--ds-color-fg-muted)] md:text-sm">
                {locale === "en"
                  ? "Projects"
                  : locale === "ru"
                    ? "Проектов"
                    : "Layihə"}
              </span>
            </div>
            <div className="col-span-2 flex flex-col items-center justify-center border-t border-[var(--color-border)] pt-8 md:col-span-1 md:border-l md:border-t-0 md:pt-0">
              <span className="text-3xl font-bold tabular-nums text-[var(--ds-color-fg)] md:text-4xl">
                100%
              </span>
              <span className="mt-1 text-xs font-medium text-[var(--ds-color-fg-muted)] md:text-sm">
                {ui.satisfaction}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-premium-el hero-premium-el--cta mb-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
          <Link
            href={primaryHref}
            className="hero-premium-cta-primary w-full sm:w-auto sm:min-w-[200px]"
          >
            {loc(content?.ctaPrimary, locale) || ui.ctaProjects}
          </Link>
          <Link
            href={secondaryHref}
            className="hero-premium-cta-ghost w-full sm:w-auto sm:min-w-[200px]"
          >
            {loc(content?.ctaSecondary, locale) || ui.ctaContact}
          </Link>
        </div>

        {social &&
        (social.github || social.linkedin || social.instagram) ? (
          <div className="hero-premium-el hero-premium-el--social flex flex-wrap items-center justify-center gap-3">
            {social.github ? (
              <a
                href={social.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="hero-premium-social-btn"
              >
                <FaGithub className="size-5" aria-hidden />
              </a>
            ) : null}
            {social.linkedin ? (
              <a
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="hero-premium-social-btn"
              >
                <FaLinkedin className="size-5" aria-hidden />
              </a>
            ) : null}
            {social.instagram ? (
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hero-premium-social-btn"
              >
                <FaInstagram className="size-5" aria-hidden />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      <a
        href="#projects"
        className="hero-premium-scroll focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-ring)]"
        aria-label={ui.scroll}
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
          {ui.scroll}
        </span>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </a>
    </section>
  );
}
