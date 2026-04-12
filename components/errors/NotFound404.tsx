"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";

const DIGITS = ["4", "0", "4"] as const;

const PARTICLE_COUNT = 14;

function randomInRange(min: number, max: number, seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return min + (x - Math.floor(x)) * (max - min);
}

type NavCard = {
  href: string;
  emoji: string;
  titleKey: "cardHomeTitle" | "cardBlogTitle" | "cardWorkTitle";
  descKey: "cardHomeDesc" | "cardBlogDesc" | "cardWorkDesc";
};

const NAV_CARDS: NavCard[] = [
  { href: "", emoji: "🏠", titleKey: "cardHomeTitle", descKey: "cardHomeDesc" },
  { href: "/blog", emoji: "📝", titleKey: "cardBlogTitle", descKey: "cardBlogDesc" },
  { href: "/case-studies", emoji: "💼", titleKey: "cardWorkTitle", descKey: "cardWorkDesc" },
];

export default function NotFound404() {
  const locale = useLocale();
  const t = useTranslations("errors.notFound");
  const reduce = useReducedMotion();

  const digitTransition = reduce
    ? { duration: 0 }
    : { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const };

  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    id: i,
    left: `${randomInRange(4, 92, i)}%`,
    top: `${randomInRange(8, 88, i + 17)}%`,
    size: randomInRange(3, 8, i + 31),
    duration: randomInRange(14, 26, i + 47),
    delay: randomInRange(0, 4, i + 61),
  }));

  return (
    <div className="relative isolate min-h-full overflow-hidden bg-[var(--color-primary)] px-4 py-12 dark:bg-[var(--color-bg)]">
      {!reduce ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full will-change-transform"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: "var(--color-accent)",
                opacity: 0.12,
              }}
              animate={
                reduce
                  ? undefined
                  : {
                      y: [0, -28, 12, -18, 0],
                      x: [0, 10, -14, 8, 0],
                      opacity: [0.1, 0.28, 0.14, 0.22, 0.1],
                    }
              }
              transition={{
                duration: p.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: p.delay,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="relative z-[1] mx-auto flex max-w-3xl flex-col items-center text-center">
        <div
          className="flex select-none items-baseline justify-center gap-[0.06em] font-bold leading-none tracking-tighter text-[clamp(6rem,20vw,14rem)]"
          aria-hidden
        >
          {DIGITS.map((d, i) => (
            <motion.span
              key={`${d}-${i}`}
              initial={reduce ? false : { opacity: 0, y: -40 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ ...digitTransition, delay: reduce ? 0 : i * 0.1 }}
              className="error-glitch-digit font-sans"
              data-char={d}
            >
              {d}
            </motion.span>
          ))}
        </div>

        <div className="mt-2 w-full max-w-md px-2">
          <svg
            className="h-8 w-full"
            viewBox="0 0 400 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
          >
            <defs>
              <linearGradient id="notFoundWaveGrad" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="var(--color-accent)" />
                <stop offset="0.5" stopColor="var(--color-accent-hover, #6d28d9)" />
                <stop offset="1" stopColor="var(--color-accent)" />
              </linearGradient>
            </defs>
            <path
              className="error-wave-path"
              d="M0 20 C 60 4, 120 36, 180 18 S 300 6, 400 22"
              stroke="url(#notFoundWaveGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.35 }}
          className="mt-8 max-w-lg"
        >
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-white dark:text-[var(--color-text)] sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-white/75 dark:text-[var(--color-text-muted)] sm:text-lg">
            {t("subtitle")}
          </p>
        </motion.div>

        <motion.ul
          className="mt-12 grid w-full max-w-2xl gap-4 sm:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={
            reduce
              ? undefined
              : {
                  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.45 } },
                }
          }
        >
          {NAV_CARDS.map((card) => (
            <motion.li
              key={card.titleKey}
              variants={
                reduce
                  ? undefined
                  : {
                      hidden: { opacity: 0, y: 28 },
                      visible: { opacity: 1, y: 0 },
                    }
              }
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                href={`/${locale}${card.href}`}
                className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/5 p-5 text-left shadow-lg shadow-black/20 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 hover:border-[var(--color-accent)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-black/40 dark:hover:border-[var(--color-accent)]"
              >
                <span className="text-2xl" aria-hidden>
                  {card.emoji}
                </span>
                <span className="mt-3 font-semibold text-white dark:text-[var(--color-text)]">
                  {t(card.titleKey)}
                </span>
                <span className="mt-1 text-sm text-white/65 dark:text-[var(--color-text-muted)]">
                  {t(card.descKey)}
                </span>
              </Link>
            </motion.li>
          ))}
        </motion.ul>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: reduce ? 0 : 0.85 }}
          className="mt-12 text-sm text-white/60 dark:text-[var(--color-text-muted)]"
        >
          <p className="font-medium text-white/80 dark:text-[var(--color-text)]">{t("suggestions")}</p>
          <nav className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2">
            <Link
              className="rounded-md text-[var(--color-accent)] underline-offset-4 transition-colors hover:text-[var(--color-accent-hover)] hover:underline dark:text-[var(--color-accent)]"
              href={`/${locale}/about`}
            >
              {t("popularAbout")}
            </Link>
            <span className="text-white/30 dark:text-white/20" aria-hidden>
              ·
            </span>
            <Link
              className="rounded-md text-[var(--color-accent)] underline-offset-4 transition-colors hover:text-[var(--color-accent-hover)] hover:underline dark:text-[var(--color-accent)]"
              href={`/${locale}/blog`}
            >
              {t("popularBlog")}
            </Link>
            <span className="text-white/30 dark:text-white/20" aria-hidden>
              ·
            </span>
            <Link
              className="rounded-md text-[var(--color-accent)] underline-offset-4 transition-colors hover:text-[var(--color-accent-hover)] hover:underline dark:text-[var(--color-accent)]"
              href={`/${locale}/case-studies`}
            >
              {t("popularCaseStudies")}
            </Link>
          </nav>
        </motion.div>
      </div>
    </div>
  );
}
