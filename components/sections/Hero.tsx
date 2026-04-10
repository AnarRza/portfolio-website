"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

type L = { az: string; en: string; ru: string };

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop";

/** When false and avatar is empty, shows gradient initials instead of Unsplash. */
const HERO_EMPTY_USE_UNSPLASH = true;

function initialsFromName(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "?";
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

export type HeroData = {
  profile?: {
    name: string;
    avatar?: string;
    image?: string;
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
  socialMedia?:
    | {
        github?: string;
        linkedin?: string;
        twitter?: string;
        instagram?: string;
      }
    | Record<string, unknown>[];
};

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

function normalizeSocial(
  raw: HeroData["socialMedia"],
): {
  github?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
} | undefined {
  if (!raw || typeof raw !== "object") return undefined;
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

const ROLE_CYCLE: Record<string, string[]> = {
  az: ["Marketing Mütəxəssisi", "SEO Eksperti", "Web Developer"],
  en: ["Marketing Specialist", "SEO Expert", "Web Developer"],
  ru: ["Маркетолог", "SEO-эксперт", "Web-разработчик"],
};

const UI = {
  az: {
    badge: "Açıq işə hazıram",
    photoPill: "İş üçün əlçatan",
    satisfaction: "Müştəri razılığı",
    ctaProjects: "Layihələri gör",
    ctaContact: "Əlaqə",
    scroll: "Layihələrə keç",
    cardProjects: "Layihə",
    cardRating: "Reytinq",
  },
  en: {
    badge: "Open to work",
    photoPill: "Available for work",
    satisfaction: "Client satisfaction",
    ctaProjects: "View projects",
    ctaContact: "Contact me",
    scroll: "Scroll to projects",
    cardProjects: "Projects",
    cardRating: "Rating",
  },
  ru: {
    badge: "Открыт к предложениям",
    photoPill: "Доступен для работы",
    satisfaction: "Удовлетворённость клиентов",
    ctaProjects: "Смотреть проекты",
    ctaContact: "Связаться",
    scroll: "К проектам",
    cardProjects: "Проектов",
    cardRating: "Рейтинг",
  },
} as const;

function useTypewriterPhrases(locale: string, titleFromDb: string): string[] {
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
  const social = normalizeSocial(initialData?.socialMedia);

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

  const exp =
    profile?.yearsExperience && profile.yearsExperience > 0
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

  const displayName = profile?.name?.trim() || "—";
  const rawAvatar =
    (typeof profile?.avatar === "string" && profile.avatar.trim()) ||
    (typeof profile?.image === "string" && profile.image.trim()) ||
    "";
  const imageSrc = rawAvatar
    ? rawAvatar
    : HERO_EMPTY_USE_UNSPLASH
      ? PLACEHOLDER_IMAGE
      : "";
  const isRemote = /^https?:\/\//i.test(imageSrc);

  const yearsLabel =
    locale === "en"
      ? "Years experience"
      : locale === "ru"
        ? "Лет опыта"
        : "İl təcrübə";
  const projectsLabel =
    locale === "en" ? "Projects" : locale === "ru" ? "Проектов" : "Layihə";

  const roleClass = reduceMotion
    ? "text-2xl font-bold text-cyan-400 md:text-2xl"
    : "hero-split-role text-2xl font-bold md:text-2xl";

  return (
    <section
      id="hero"
      className="hero-split relative isolate flex min-h-[100vh] flex-col overflow-hidden px-4 pb-28 pt-24 md:pb-32 md:pt-28 lg:pt-32"
      aria-labelledby="hero-heading"
    >
      <div className="hero-split__blobs" aria-hidden>
        <div className="hero-split__orb hero-split__orb--1" />
        <div className="hero-split__orb hero-split__orb--2" />
        <div className="hero-split__orb hero-split__orb--3" />
        <div className="hero-split__orb hero-split__orb--4" />
      </div>
      <div className="hero-split__gridlines" aria-hidden />
      <div className="hero-split__dots" aria-hidden />
      <div className="hero-split__noise" aria-hidden />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 lg:grid lg:grid-cols-5 lg:items-center lg:gap-10 xl:gap-16">
        <div className="hero-split-el hero-split-el--visual order-1 flex justify-center lg:order-2 lg:col-span-2">
          <div className="hero-split-visual">
            <div className="hero-split-photo-bg" aria-hidden />
            <div
              className="hero-split-fcard hero-split-fcard--tl"
              aria-hidden
            >
              ✓ {proj}+ {ui.cardProjects}
            </div>
            <div
              className="hero-split-fcard hero-split-fcard--br hero-split-fcard--delay"
              aria-hidden
            >
              ⭐ 5.0 {ui.cardRating}
            </div>
            <div className="hero-split-photo-ring">
              <div className="hero-split-photo-ring__spin" aria-hidden />
              <div className="hero-split-photo-pill">{ui.photoPill}</div>
              <div className="hero-split-photo-mask relative">
                {imageSrc ? (
                  <Image
                    src={imageSrc}
                    alt={displayName}
                    fill
                    sizes="(max-width: 1024px) 280px, 380px"
                    className="object-cover"
                    priority
                    unoptimized={!isRemote}
                  />
                ) : (
                  <div className="hero-split-initials">
                    {initialsFromName(displayName)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="order-2 flex flex-col text-center lg:order-1 lg:col-span-3 lg:text-left">
          <div className="hero-split-el hero-split-el--badge mb-6 flex justify-center lg:justify-start">
            <div className="hero-split-badge">
              <span
                className="hero-badge-dot size-2.5 shrink-0 rounded-full bg-emerald-400"
                aria-hidden
              />
              <span>{ui.badge}</span>
            </div>
          </div>

          <h1
            id="hero-heading"
            className="hero-split-el hero-split-el--h1 hero-split-h1 mb-5"
          >
            {displayName}
          </h1>

          <p
            className={`hero-split-el hero-split-el--role mb-5 min-h-[2rem] md:min-h-[2.25rem] ${roleClass}`}
            aria-live={reduceMotion ? undefined : "polite"}
          >
            <span>{roleDisplay}</span>
            {!reduceMotion ? (
              <span className="ml-0.5 inline-block w-2 animate-pulse font-light text-cyan-300">
                |
              </span>
            ) : null}
          </p>

          {desc ? (
            <p className="hero-split-el hero-split-el--desc mx-auto mb-10 line-clamp-2 max-w-xl text-base text-white/70 lg:mx-0 lg:max-w-2xl md:text-lg">
              {desc}
            </p>
          ) : (
            <div className="hero-split-el hero-split-el--desc mb-10" />
          )}

          <div className="hero-split-el hero-split-el--stats mb-10 w-full">
            <div className="mx-auto grid max-w-xl grid-cols-2 gap-y-8 border-white/10 lg:mx-0 lg:max-w-none lg:grid-cols-3 lg:gap-y-0">
              <div className="flex flex-col items-center border-r border-white/10 px-2 lg:items-start">
                <span className="text-3xl font-bold tabular-nums text-white md:text-4xl">
                  {exp}+
                </span>
                <span className="mt-1 text-xs font-medium text-white/50 md:text-sm">
                  {yearsLabel}
                </span>
              </div>
              <div className="flex flex-col items-center px-2 lg:border-r lg:border-white/10 lg:items-start">
                <span className="text-3xl font-bold tabular-nums text-white md:text-4xl">
                  {proj}+
                </span>
                <span className="mt-1 text-xs font-medium text-white/50 md:text-sm">
                  {projectsLabel}
                </span>
              </div>
              <div className="col-span-2 flex flex-col items-center justify-center border-t border-white/10 pt-8 lg:col-span-1 lg:border-l lg:border-t-0 lg:items-start lg:pt-0 lg:pl-6">
                <span className="text-3xl font-bold tabular-nums text-white md:text-4xl">
                  100%
                </span>
                <span className="mt-1 text-xs font-medium text-white/50 md:text-sm">
                  {ui.satisfaction}
                </span>
              </div>
            </div>
          </div>

          <div className="hero-split-el hero-split-el--cta mb-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href={primaryHref}
              className="hero-split-cta-primary w-full sm:w-auto sm:min-w-[200px]"
            >
              {loc(content?.ctaPrimary, locale) || ui.ctaProjects}
            </Link>
            <Link
              href={secondaryHref}
              className="hero-split-cta-ghost w-full sm:w-auto sm:min-w-[200px]"
            >
              {loc(content?.ctaSecondary, locale) || ui.ctaContact}
            </Link>
          </div>

          {social &&
          (social.github || social.linkedin || social.instagram) ? (
            <div className="hero-split-el hero-split-el--social flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {social.github ? (
                <a
                  href={social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="hero-split-social-btn"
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
                  className="hero-split-social-btn"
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
                  className="hero-split-social-btn"
                >
                  <FaInstagram className="size-5" aria-hidden />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <a
        href="#projects"
        className="hero-split-scroll focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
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
