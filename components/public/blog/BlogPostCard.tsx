/**
 * @file BlogPostCard.tsx
 * @description Marketing blog card for index grid.
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";

import { cn } from "@/lib/cn";
import { isRemoteHttpSrc } from "@/lib/image/remote-src";
import type { BlogIndexPost } from "@/lib/blog/blog-index-post";

type LocaleKey = "az" | "en" | "ru";

function pickLocale(locale: string): LocaleKey {
  return locale === "en" || locale === "ru" ? locale : "az";
}

function initials(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (!p.length) return "A";
  if (p.length === 1) return p[0]!.slice(0, 2).toUpperCase();
  return (p[0]![0]! + p[1]![0]!).toUpperCase();
}

type Props = {
  post: BlogIndexPost;
  locale: string;
  readLabel: string;
  readSuffix: string;
  ctaRead: string;
  featuredBadge: string;
  index: number;
};

export function BlogPostCard({
  post,
  locale,
  readLabel,
  readSuffix,
  ctaRead,
  featuredBadge,
  index,
}: Props) {
  const loc = pickLocale(locale);
  const rawSlug = post.slug[loc] || post.slug.az;
  const cleanSlug = rawSlug.replace(/^\/+/, "");
  const href = `/${locale}/blog/${cleanSlug}`;
  const title = post.title[loc] || post.title.az;
  const excerpt = post.excerpt[loc] || post.excerpt.az;
  const primaryTag = post.tags[0];
  const reduce = useReducedMotion();

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group h-full",
        post.featured &&
          "rounded-2xl border-l-4 border-l-[var(--color-accent)] p-0.5 pl-1",
      )}
    >
      <Link
        href={href}
        className={cn(
          "flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm transition-[transform,box-shadow] duration-300",
          "motion-safe:hover:-translate-y-1.5 motion-safe:hover:shadow-xl",
          "dark:border-white/10 dark:bg-white/[0.05] dark:backdrop-blur-md dark:motion-safe:hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)]",
          post.featured && "border-[var(--color-accent)]/25",
        )}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt=""
              fill
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.05]"
              sizes="(max-width:768px) 100vw, (max-width:1280px) 50vw, 33vw"
              unoptimized={isRemoteHttpSrc(post.coverImage)}
            />
          ) : (
            <div
              className="flex h-full min-h-[140px] items-center justify-center bg-gradient-to-br from-[var(--color-accent)] via-[var(--color-accent-hover)] to-[var(--color-primary)] font-heading text-[clamp(1.75rem,4vw,2.5rem)] font-bold text-[var(--ds-color-accent-fg)]"
              aria-hidden
            >
              {initials(title)}
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-primary)]/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-[#020617]/85 motion-reduce:transition-none" />
          <div className="absolute left-3 top-3 z-[2] flex flex-wrap items-center gap-2">
            {primaryTag ? (
              <span className="rounded-full bg-[#0a0f1e]/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm dark:bg-white/15 dark:text-[var(--color-text)]">
                {primaryTag}
              </span>
            ) : null}
            {post.featured ? (
              <span className="rounded-full bg-amber-500/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-950 shadow-sm">
                {featuredBadge}
              </span>
            ) : null}
          </div>
          <span className="sr-only">{title}</span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p
            className="text-[clamp(0.7rem,1.1vw,0.75rem)] text-[var(--color-text-muted)]"
            style={{ fontSize: "clamp(0.7rem, 1.1vw, 0.75rem)" }}
          >
            {new Date(post.publishedAt).toLocaleDateString(loc, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
            <span className="mx-1.5 opacity-50">·</span>
            {readLabel} {post.readTime} {readSuffix}
          </p>
          <h2
            className="mt-2 line-clamp-2 font-heading font-bold text-[var(--color-text)]"
            style={{ fontSize: "clamp(1rem,1.9vw,1.2rem)" }}
          >
            {title}
          </h2>
          <p
            className="mt-2 line-clamp-3 flex-1 text-[var(--color-text-muted)]"
            style={{ fontSize: "clamp(0.8125rem,1.25vw,0.9rem)" }}
          >
            {excerpt}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[var(--color-border)] pt-4 dark:border-white/15">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-muted)] text-xs font-bold text-[var(--color-accent)]"
                aria-hidden
              >
                {initials(post.author)}
              </span>
              <span className="truncate text-sm font-medium text-[var(--color-text-muted)]">
                {post.author}
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--color-accent)] transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none">
              {ctaRead}
              <FaArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none" aria-hidden />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
