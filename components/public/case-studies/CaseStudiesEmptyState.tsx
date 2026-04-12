/**
 * @file CaseStudiesEmptyState.tsx
 * @description Branded empty states for case study index (global, filtered, or search).
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

type Variant = "global" | "filtered" | "search";

type Props = {
  variant: Variant;
  title: string;
  description?: string;
  clearLabel?: string;
  onClear?: () => void;
  adminHint?: string;
  adminHref?: string;
  adminLinkLabel?: string;
};

function FilterIllustration({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect
        x="24"
        y="28"
        width="152"
        height="104"
        rx="14"
        className="stroke-[var(--color-accent)]"
        strokeWidth="2"
        fill="none"
      />
      <circle cx="70" cy="72" r="10" className="fill-[var(--color-accent)]/35" />
      <circle cx="100" cy="72" r="10" className="fill-[var(--color-accent)]/55" />
      <circle cx="130" cy="72" r="10" className="fill-[var(--color-accent)]" />
      <path
        d="M56 104h88"
        className="stroke-[var(--color-text-muted)]"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

export function CaseStudiesEmptyState({
  variant,
  title,
  description,
  clearLabel,
  onClear,
  adminHint,
  adminHref,
  adminLinkLabel,
}: Props) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/60 px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.03]"
      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
      animate={reduce ? undefined : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      role="status"
    >
      {variant === "global" ? (
        <span className="text-[clamp(3rem,8vw,4.5rem)] leading-none" aria-hidden>
          🚀
        </span>
      ) : (
        <FilterIllustration className="mb-2 h-36 w-44 max-w-full text-[var(--color-accent)]" />
      )}

      <h2
        className="mt-4 max-w-md font-heading font-bold text-[var(--color-text)]"
        style={{ fontSize: "clamp(1.15rem, 2.4vw, 1.5rem)" }}
      >
        {title}
      </h2>
      {description ? (
        <p
          className="mt-2 max-w-md text-pretty text-[var(--color-text-muted)]"
          style={{ fontSize: "clamp(0.875rem, 1.5vw, 1rem)" }}
        >
          {description}
        </p>
      ) : null}

      {(variant === "filtered" || variant === "search") && clearLabel && onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-8 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[var(--color-accent)] px-6 py-2.5 text-sm font-semibold text-[var(--ds-color-accent-fg)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
        >
          {clearLabel}
        </button>
      ) : null}

      {variant === "global" && adminHint && adminHref && adminLinkLabel ? (
        <p
          className="mt-6 max-w-md text-pretty text-[var(--color-text-muted)]"
          style={{ fontSize: "clamp(0.8rem, 1.4vw, 0.95rem)" }}
        >
          {adminHint}{" "}
          <Link
            href={adminHref}
            className="font-semibold text-[var(--color-accent)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            {adminLinkLabel}
          </Link>
        </p>
      ) : null}
    </motion.div>
  );
}
