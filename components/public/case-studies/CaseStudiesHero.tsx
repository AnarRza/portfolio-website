/**
 * @file CaseStudiesHero.tsx
 * @description Full-bleed marketing hero for /case-studies with motion and decorative cards.
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";

import WaveDivider from "@/components/about/WaveDivider";

type Props = {
  overline: string;
  title: string;
  subtitle: string;
  publishedBadge: string;
};

function titleWords(title: string): string[] {
  return title.trim().split(/\s+/).filter(Boolean);
}

function initialsFromTitle(title: string): string {
  const parts = titleWords(title);
  if (parts.length === 0) return "CS";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
}

export function CaseStudiesHero({
  overline,
  title,
  subtitle,
  publishedBadge,
}: Props) {
  const reduce = useReducedMotion();
  const words = titleWords(title);

  const floatCards = [
    { label: "Growth", sub: "+247%", delay: 0 },
    { label: "Scale", sub: "3×", delay: 0.12 },
    { label: "Revenue", sub: "$1.2M", delay: 0.24 },
  ] as const;

  return (
    <section
      className="relative overflow-hidden bg-[var(--color-primary)] text-[var(--ds-color-primary-fg)] dark:bg-[var(--color-surface)] dark:text-[var(--color-text)]"
      aria-labelledby="case-studies-hero-heading"
    >
      <div
        className="pointer-events-none absolute -right-24 top-1/4 h-[420px] w-[420px] rounded-full bg-[var(--color-accent)]/20 blur-3xl motion-reduce:opacity-40"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-32 bottom-0 h-[320px] w-[320px] rounded-full bg-[var(--color-accent)]/15 blur-3xl motion-reduce:opacity-40"
        aria-hidden
      />

      <div className="section-padding-x relative z-[1] mx-auto flex max-w-7xl flex-col gap-12 pb-4 pt-10 md:flex-row md:items-center md:justify-between md:gap-8 md:pb-6 md:pt-14 lg:pt-16">
        <div className="max-w-xl">
          <p
            className="mb-3 text-[clamp(0.65rem,1.2vw,0.75rem)] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)] dark:text-[var(--color-accent)]"
            style={{ fontSize: "clamp(0.65rem, 1.2vw, 0.75rem)" }}
          >
            {overline}
          </p>

          <h1
            id="case-studies-hero-heading"
            className="font-heading text-balance font-bold tracking-tight text-white dark:text-[var(--color-text)]"
            style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", lineHeight: 1.05 }}
          >
            {reduce ? (
              title
            ) : (
              <span className="inline-flex flex-wrap gap-x-[0.25em] gap-y-0">
                {words.map((w, i) => (
                  <motion.span
                    key={`${w}-${i}`}
                    className="inline-block"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: i * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {w}
                  </motion.span>
                ))}
              </span>
            )}
          </h1>

          <p
            className="mt-4 max-w-md text-pretty text-white/80 dark:text-[var(--color-text-muted)]"
            style={{ fontSize: "clamp(0.95rem, 1.6vw, 1.125rem)", lineHeight: 1.55 }}
          >
            {subtitle}
          </p>

          <motion.div
            className="mt-6 inline-flex"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
          >
            <span className="rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--ds-color-accent-fg)] shadow-lg shadow-[var(--color-accent)]/25">
              {publishedBadge}
            </span>
          </motion.div>
        </div>

        <div
          className="relative mx-auto h-[min(22rem,52vw)] w-full max-w-sm md:mx-0 md:max-w-md"
          aria-hidden
        >
          {floatCards.map((c, idx) => (
            <motion.div
              key={c.label}
              className="absolute w-[min(11rem,42vw)] rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-white/5"
              style={{
                left: `${12 + idx * 18}%`,
                top: `${8 + idx * 14}%`,
                rotate: idx === 0 ? -6 : idx === 1 ? 2 : -3,
              }}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={
                reduce
                  ? undefined
                  : {
                      opacity: 1,
                      y: [0, -6, 0],
                    }
              }
              transition={
                reduce
                  ? undefined
                  : {
                      opacity: { delay: c.delay + 0.2, duration: 0.5 },
                      y: {
                        delay: c.delay + 0.5,
                        duration: 4.5 + idx,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                    }
              }
            >
              <div
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-hover)] text-xs font-bold text-[var(--ds-color-accent-fg)]"
              >
                {initialsFromTitle(c.label)}
              </div>
              <div
                className="text-xs font-semibold uppercase tracking-wider text-white/70 dark:text-[var(--color-text-muted)]"
              >
                {c.label}
              </div>
              <div
                className="mt-1 text-2xl font-bold tabular-nums text-white dark:text-[var(--color-text)]"
              >
                {c.sub}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <WaveDivider
        backgroundClassName="bg-[var(--color-primary)] dark:bg-[var(--color-surface)]"
        waveFillClassName="fill-[var(--color-bg)]"
      />
    </section>
  );
}
