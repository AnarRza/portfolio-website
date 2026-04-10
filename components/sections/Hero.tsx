// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Above-the-fold marketing hero — identity, proof (stats), CTAs, social proof, scroll affordance.
// ⚡ DESIGN DECISION: Full-viewport layout + CSS mesh (no JS paint) + Framer stagger; tokens from Step 1 (`--ds-*` / `--color-*`).
// ♿ ACCESSIBILITY: Skip-friendly structure; social links have `aria-label`; scroll control is a real link to `#projects`.
// 📱 MOBILE: `min-h-[100dvh]`, stacked CTAs, 44×44 social targets, readable body copy width.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useLocale } from "next-intl";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaGithub, FaInstagram, FaLinkedin, FaTwitter } from "react-icons/fa";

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

const UI = {
  az: {
    badge: "Açıq işə hazıram",
    exp: "İl təcrübə",
    projects: "Tamamlanmış layihə",
    ctaProjects: "Layihələri gör",
    ctaContact: "Əlaqə",
    scroll: "Aşağı sürüşdür",
  },
  en: {
    badge: "Open to work",
    exp: "Years experience",
    projects: "Projects delivered",
    ctaProjects: "View projects",
    ctaContact: "Contact me",
    scroll: "Scroll to projects",
  },
  ru: {
    badge: "Открыт к предложениям",
    exp: "Лет опыта",
    projects: "Завершённых проектов",
    ctaProjects: "Смотреть проекты",
    ctaContact: "Связаться",
    scroll: "К проектам",
  },
} as const;

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.06,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Hero({ initialData }: { initialData: HeroData | null }) {
  const locale = useLocale() as keyof typeof UI;
  const ui = UI[locale] ?? UI.az;
  const content = initialData?.content;
  const profile = initialData?.profile;
  const social = initialData?.socialMedia;

  const secondaryHref =
    content?.ctaSecondaryUrl?.startsWith("/") === true
      ? `/${locale}${content.ctaSecondaryUrl}`
      : content?.ctaSecondaryUrl?.startsWith("http") === true
        ? content.ctaSecondaryUrl
        : `/${locale}/contact`;

  const primaryHref = content?.ctaPrimaryUrl || "#projects";

  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] flex-col overflow-hidden px-4 pb-10 pt-24 md:pb-14 md:pt-28"
      aria-labelledby="hero-heading"
    >
      <div className="hero-mesh-bg pointer-events-none absolute inset-0 -z-20" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[var(--color-bg)]/65 dark:bg-[var(--color-bg)]/75"
        aria-hidden
      />

      <motion.div
        className="relative z-0 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center text-center"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item}>
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[var(--color-border)] bg-[var(--ds-color-bg-elevated)]/80 px-4 py-2 text-sm font-medium text-[var(--ds-color-fg)] shadow-sm backdrop-blur-sm dark:bg-[var(--ds-color-bg-elevated)]/60">
            <span
              className="hero-badge-dot size-2.5 shrink-0 rounded-full bg-emerald-500"
              aria-hidden
            />
            <span>{ui.badge}</span>
          </div>
        </motion.div>

        <motion.h1
          id="hero-heading"
          variants={item}
          className="ds-text-h1 mb-4 font-bold text-[var(--ds-color-fg)]"
        >
          {profile?.name || "—"}
        </motion.h1>

        <motion.p
          variants={item}
          className="mb-4 text-xl font-semibold text-[var(--ds-color-accent)] md:text-2xl lg:text-3xl"
        >
          {loc(content?.title, locale) || (locale === "en" ? "Marketing manager" : "Marketinq meneceri")}
        </motion.p>

        <motion.p
          variants={item}
          className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-[var(--ds-color-fg-muted)] md:text-lg"
        >
          {loc(content?.bio, locale) ||
            loc(content?.subtitle, locale) ||
            ""}
        </motion.p>

        {(profile?.yearsExperience != null || profile?.projectsCompleted != null) && (
          <motion.div
            variants={item}
            className="mb-10 flex w-full flex-col justify-center gap-6 sm:flex-row sm:gap-12"
          >
            {profile?.yearsExperience != null && profile.yearsExperience > 0 && (
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold tabular-nums text-[var(--ds-color-accent)] md:text-4xl">
                  {profile.yearsExperience}+
                </span>
                <span className="mt-1 text-sm text-[var(--ds-color-fg-muted)]">
                  {ui.exp}
                </span>
              </div>
            )}
            {profile?.projectsCompleted != null && profile.projectsCompleted > 0 && (
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bold tabular-nums text-[var(--ds-color-accent)] md:text-4xl">
                  {profile.projectsCompleted}+
                </span>
                <span className="mt-1 text-sm text-[var(--ds-color-fg-muted)]">
                  {ui.projects}
                </span>
              </div>
            )}
          </motion.div>
        )}

        <motion.div
          variants={item}
          className="mb-10 flex w-full max-w-md flex-col gap-3 self-center sm:max-w-none sm:flex-row sm:justify-center sm:gap-4"
        >
          <Link
            href={primaryHref}
            className="btn-primary inline-flex min-h-11 min-w-[44px] items-center justify-center rounded-[var(--radius-lg)] px-8 py-3 text-base font-semibold"
          >
            {loc(content?.ctaPrimary, locale) || ui.ctaProjects}
          </Link>
          <Link
            href={secondaryHref}
            className="inline-flex min-h-11 min-w-[44px] items-center justify-center rounded-[var(--radius-lg)] border-2 border-[var(--ds-color-accent)] bg-transparent px-8 py-3 text-base font-semibold text-[var(--ds-color-accent)] transition-colors hover:bg-[var(--ds-color-accent)] hover:text-[var(--ds-color-accent-fg)]"
          >
            {loc(content?.ctaSecondary, locale) || ui.ctaContact}
          </Link>
        </motion.div>

        {social && Object.values(social).some(Boolean) && (
          <motion.div
            variants={item}
            className="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          >
            {social.github ? (
              <a
                href={social.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--ds-color-fg-muted)] transition-colors hover:bg-[var(--ds-color-bg-muted)] hover:text-[var(--ds-color-fg)]"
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
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--ds-color-fg-muted)] transition-colors hover:bg-[var(--ds-color-bg-muted)] hover:text-[var(--ds-color-accent)]"
              >
                <FaLinkedin className="size-5" aria-hidden />
              </a>
            ) : null}
            {social.twitter ? (
              <a
                href={social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--ds-color-fg-muted)] transition-colors hover:bg-[var(--ds-color-bg-muted)] hover:text-sky-500"
              >
                <FaTwitter className="size-5" aria-hidden />
              </a>
            ) : null}
            {social.instagram ? (
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex size-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--ds-color-fg-muted)] transition-colors hover:bg-[var(--ds-color-bg-muted)] hover:text-pink-500"
              >
                <FaInstagram className="size-5" aria-hidden />
              </a>
            ) : null}
          </motion.div>
        )}
      </motion.div>

      <div className="relative z-0 mt-auto flex justify-center pt-6 md:pt-10">
        <a
          href="#projects"
          className="hero-scroll-hint inline-flex min-h-11 min-w-11 flex-col items-center justify-end gap-1 rounded-[var(--radius-md)] text-[var(--ds-color-fg-muted)] transition-colors hover:text-[var(--ds-color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-ring)]"
          aria-label={ui.scroll}
        >
          <span className="text-xs font-medium uppercase tracking-wider">
            {ui.scroll}
          </span>
          <svg
            width="22"
            height="22"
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
      </div>
    </section>
  );
}
