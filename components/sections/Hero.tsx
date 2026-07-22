"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import Image from "next/image";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

import type { HeroData } from "@/lib/marketing/hero-types";
import { Link } from "@/i18n/navigation";
import { localizeField, localizeRolesList } from "@/lib/utils/localize";
import { SITE_LINKS } from "@/lib/utils/links";

export type { HeroData };

type L = { az: string; en: string; ru: string };

const HERO_PARTICLE_COUNT = 26;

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

function loc(
  obj: L | string | Record<string, string> | undefined,
  locale: string,
): string {
  return localizeField(
    obj as string | Record<string, string> | undefined,
    locale,
    "",
  ).trim();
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

function useTypewriterPhrases(locale: string, roleLines: string[], titleFromDb: string): string[] {
  return useMemo(() => {
    if (roleLines && roleLines.length > 0) {
      return roleLines.map((s) => s.trim()).filter((s) => s.length > 0);
    }
    const base = ROLE_CYCLE[locale] ?? ROLE_CYCLE.az;
    const t = titleFromDb.trim();
    const merged = !t
      ? [...base]
      : [t, ...base.filter((x) => x.toLowerCase() !== t.toLowerCase())];
    return merged.map((s) => s.trim()).filter((s) => s.length > 0);
  }, [locale, roleLines, titleFromDb]);
}

const TYPE_MS = 78;
const DELETE_MS = 42;
const HOLD_MS = 2400;

function useHeroParticles() {
  return useMemo(
    () =>
      Array.from({ length: HERO_PARTICLE_COUNT }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        top: (i * 23 + 17) % 100,
        duration: 16 + (i % 6) * 2.2,
        delay: (i * 0.85) % 11,
      })),
    [],
  );
}

function useTypewriter(phrases: string[], enabled: boolean) {
  const cleaned = useMemo(
    () => phrases.map((p) => p.trim()).filter((p) => p.length > 0),
    [phrases],
  );
  const phraseKey = cleaned.join("\u0001");

  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "deleting">("typing");
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setText(cleaned[0] ?? "");
      return;
    }
    setText("");
    setPhase("typing");
    setIdx(0);
  }, [enabled, phraseKey]);

  useEffect(() => {
    if (!enabled || cleaned.length === 0) return;

    const full = cleaned[idx % cleaned.length];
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
      setIdx((i) => (i + 1) % cleaned.length);
      setPhase("typing");
    }

    return () => clearTimeout(id);
  }, [enabled, cleaned, text, phase, idx]);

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

  const roleLines = localizeRolesList(initialData?.roles ?? null, locale);
  const titleFromDb =
    loc(content?.title as L | string | undefined, locale) ||
    roleLines[0] ||
    "";
  const phrases = useTypewriterPhrases(locale, roleLines, titleFromDb);
  const typed = useTypewriter(phrases, !reduceMotion);
  const roleDisplay = reduceMotion ? titleFromDb || phrases[0] || "" : typed;
  const particles = useHeroParticles();

  const exp =
    profile?.yearsExperience && profile.yearsExperience > 0
      ? profile.yearsExperience
      : 5;
  const proj =
    profile?.projectsCompleted && profile.projectsCompleted > 0
      ? profile.projectsCompleted
      : 30;

  const secondaryRaw = content?.ctaSecondaryUrl?.trim();
  const secondaryHref =
    secondaryRaw?.startsWith("http") === true
      ? secondaryRaw
      : secondaryRaw?.startsWith("/") === true
        ? secondaryRaw
        : secondaryRaw?.startsWith("#") === true
          ? secondaryRaw
          : secondaryRaw
            ? `/${secondaryRaw.replace(/^\/+/, "")}`
            : SITE_LINKS.anchors.contact;

  const primaryRaw = content?.ctaPrimaryUrl?.trim();
  const primaryHref =
    primaryRaw?.startsWith("http") === true
      ? primaryRaw
      : primaryRaw?.startsWith("/") === true
        ? primaryRaw
        : primaryRaw?.startsWith("#") === true
          ? primaryRaw
          : primaryRaw
            ? `/${primaryRaw.replace(/^\/+/, "")}`
            : SITE_LINKS.anchors.projects;

  const desc =
    loc(content?.bio as L | string | undefined, locale) ||
    loc(content?.subtitle as L | string | undefined, locale) ||
    "";

  const displayName =
    localizeField(
      profile?.name as string | Record<string, string> | undefined,
      locale,
      "",
    ).trim() || "—";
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
      className="hero-split relative isolate flex min-h-[100vh] flex-col overflow-hidden px-4 pb-28 pt-28 md:pb-32 md:pt-32 lg:pt-36"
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
      <div className="hero-split__particles" aria-hidden>
        {particles.map((p, i) => (
          <span
            key={i}
            className="hero-split__particle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="hero-split__noise" aria-hidden />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 lg:grid lg:grid-cols-5 lg:items-center lg:gap-10 xl:gap-16">
        <div className="hero-split-el hero-split-el--visual order-1 flex justify-center lg:order-2 lg:col-span-2">
          <div className="hero-split-visual">
            <div className="hero-split-photo-bg" aria-hidden />
            {initialData?.floatingCards && initialData.floatingCards.length > 0 ? (
              initialData.floatingCards.slice(0, 2).map((fc, i) => (
                <div
                  key={i}
                  className={`hero-split-fcard ${i === 0 ? "hero-split-fcard--tl" : "hero-split-fcard--br hero-split-fcard--delay"}`}
                  aria-hidden
                >
                  {fc.icon} {loc(fc.value as L | string | undefined, locale)} {loc(fc.label as L | string | undefined, locale)}
                </div>
              ))
            ) : (
              <>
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
              </>
            )}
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
                    unoptimized={isRemote}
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
              <span
                className="hero-typewriter-cursor ml-0.5 inline-block font-light text-cyan-300"
                aria-hidden
              >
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
            <div className="mx-auto flex max-w-xl flex-col items-center gap-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-y-6 lg:mx-0 lg:max-w-none lg:flex-nowrap lg:justify-start lg:gap-0">
              <div className="flex flex-col items-center sm:min-w-[7rem] lg:items-start">
                <span className="text-3xl font-bold tabular-nums text-white md:text-4xl">
                  {exp}+
                </span>
                <span className="mt-1 text-xs font-medium text-white/50 md:text-sm">
                  {yearsLabel}
                </span>
              </div>
              <div
                className="hidden h-10 w-px shrink-0 bg-[rgba(255,255,255,0.2)] sm:block"
                aria-hidden
              />
              <div className="flex flex-col items-center sm:min-w-[7rem] lg:items-start">
                <span className="text-3xl font-bold tabular-nums text-white md:text-4xl">
                  {proj}+
                </span>
                <span className="mt-1 text-xs font-medium text-white/50 md:text-sm">
                  {projectsLabel}
                </span>
              </div>
              <div
                className="hidden h-10 w-px shrink-0 bg-[rgba(255,255,255,0.2)] lg:block"
                aria-hidden
              />
              <div className="flex w-full flex-col items-center border-t border-white/10 pt-6 sm:w-auto sm:border-t-0 sm:pt-0 lg:items-start lg:pl-6">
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
              {loc(content?.ctaPrimary as L | string | undefined, locale) ||
                ui.ctaProjects}
            </Link>
            <Link
              href={secondaryHref}
              className="hero-split-cta-ghost w-full sm:w-auto sm:min-w-[200px]"
            >
              {loc(content?.ctaSecondary as L | string | undefined, locale) ||
                ui.ctaContact}
            </Link>
          </div>

          {social &&
          (social.github || social.linkedin || social.instagram) ? (
            <div className="hero-split-el hero-split-el--social flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              {social.github ? (
                <span className="hero-split-social-tip" data-tooltip="GitHub">
                  <a
                    href={social.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="hero-split-social-btn"
                  >
                    <FaGithub className="size-5" aria-hidden />
                  </a>
                </span>
              ) : null}
              {social.linkedin ? (
                <span className="hero-split-social-tip" data-tooltip="LinkedIn">
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="hero-split-social-btn"
                  >
                    <FaLinkedin className="size-5" aria-hidden />
                  </a>
                </span>
              ) : null}
              {social.instagram ? (
                <span className="hero-split-social-tip" data-tooltip="Instagram">
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="hero-split-social-btn"
                  >
                    <FaInstagram className="size-5" aria-hidden />
                  </a>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <a
        href={SITE_LINKS.anchors.projects}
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
