/**
 * @file BlogIndexHero.tsx
 * @description Blog index hero: gradient, animated heading, count badge, featured preview.
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

import type { BlogIndexPost } from "@/lib/blog/blog-index-post";
import { isRemoteHttpSrc } from "@/lib/image/remote-src";
import WaveDivider from "@/components/about/WaveDivider";

type LocaleKey = "az" | "en" | "ru";

function pickLocale(locale: string): LocaleKey {
  return locale === "en" || locale === "ru" ? locale : "az";
}

function titleWords(title: string): string[] {
  return title.trim().split(/\s+/).filter(Boolean);
}

type Props = {
  locale: string;
  overline: string;
  heading: string;
  subtitle: string;
  countBadge: string;
  featured: BlogIndexPost | null;
  featuredEyebrow: string;
  readLabel: string;
  readSuffix: string;
};

export function BlogIndexHero({
  locale,
  overline,
  heading,
  subtitle,
  countBadge,
  featured,
  featuredEyebrow,
  readLabel,
  readSuffix,
}: Props) {
  const loc = pickLocale(locale);
  const reduce = useReducedMotion();
  const words = titleWords(heading);

  const ft = featured
    ? {
        href: `/${locale}/blog/${(featured.slug[loc] || featured.slug.az).replace(/^\/+/, "")}`,
        title: featured.title[loc] || featured.title.az,
        excerpt: featured.excerpt[loc] || featured.excerpt.az,
        cover: featured.coverImage,
        read: featured.readTime,
        date: featured.publishedAt,
      }
    : null;

  return (
    <section
      className="relative overflow-hidden bg-[var(--color-primary)] text-white dark:bg-[#0a0f1e] dark:text-[var(--color-text)]"
      aria-labelledby="blog-index-hero-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.06] via-transparent to-[var(--color-bg)]/95 dark:from-white/[0.04] dark:to-[var(--color-bg)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 top-10 h-[380px] w-[380px] rounded-full bg-[var(--color-accent)]/25 blur-3xl motion-reduce:opacity-50"
        aria-hidden
      />

      <div className="section-padding-x relative z-[1] mx-auto grid max-w-7xl gap-10 pb-6 pt-10 md:grid-cols-2 md:items-center md:gap-12 md:pb-8 md:pt-14 lg:pt-16">
        <div>
          <p
            className="mb-3 font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]"
            style={{ fontSize: "clamp(0.65rem, 1.1vw, 0.75rem)" }}
          >
            {overline}
          </p>
          <h1
            id="blog-index-hero-heading"
            className="font-heading font-bold tracking-tight text-white dark:text-[var(--color-text)]"
            style={{ fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)", lineHeight: 1.05 }}
          >
            {reduce ? (
              heading
            ) : (
              <span className="inline-flex flex-wrap gap-x-[0.25em]">
                {words.map((w, i) => (
                  <motion.span
                    key={`${w}-${i}`}
                    className="inline-block"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: i * 0.055,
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
            className="mt-4 max-w-lg text-pretty text-white/85 dark:text-[var(--color-text-muted)]"
            style={{ fontSize: "clamp(0.95rem, 1.5vw, 1.1rem)", lineHeight: 1.55 }}
          >
            {subtitle}
          </p>
          <motion.div
            className="mt-6 inline-flex"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.4 }}
          >
            <span className="rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--ds-color-accent-fg)] shadow-lg shadow-[var(--color-accent)]/30">
              {countBadge}
            </span>
          </motion.div>
        </div>

        <div className="relative min-h-[14rem] md:min-h-[17rem]">
          {ft ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={reduce ? undefined : { opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="relative"
            >
              <Link
                href={ft.href}
                className="group block overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 dark:border-white/10 dark:bg-white/[0.06] motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  {ft.cover ? (
                    <Image
                      src={ft.cover}
                      alt=""
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                      sizes="(max-width:768px) 100vw, 50vw"
                      unoptimized={isRemoteHttpSrc(ft.cover)}
                    />
                  ) : (
                    <div
                      className="flex h-full items-center justify-center bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-primary)] text-2xl font-bold text-white"
                      aria-hidden
                    >
                      ★
                    </div>
                  )}
                  <span className="sr-only">{ft.title}</span>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0f1e]/90 via-[#0a0f1e]/20 to-transparent dark:from-black/80" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                      {featuredEyebrow}
                    </p>
                    <p className="mt-1 line-clamp-2 font-heading text-xl font-bold text-white md:text-2xl">
                      {ft.title}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-white/80">{ft.excerpt}</p>
                    <p className="mt-3 text-xs text-white/70">
                      {new Date(ft.date).toLocaleDateString(loc)} · {readLabel} {ft.read}{" "}
                      {readSuffix}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ) : (
            <div className="flex h-full min-h-[14rem] items-center justify-center rounded-2xl border border-dashed border-white/25 bg-white/5 p-6 text-center text-sm text-white/70 dark:border-white/15 dark:text-[var(--color-text-muted)]">
              —
            </div>
          )}
        </div>
      </div>

      <WaveDivider
        backgroundClassName="bg-[var(--color-primary)] dark:bg-[#0a0f1e]"
        waveFillClassName="fill-[var(--color-bg)]"
      />
    </section>
  );
}
