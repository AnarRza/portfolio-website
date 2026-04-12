"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { FaHome, FaRedo } from "react-icons/fa";

type ServerError500Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

function BrokenServerGraphic() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      animate={
        reduce
          ? undefined
          : { rotate: [-5, 5, -4, 4, -3, 3, 0] }
      }
      transition={{
        duration: 4,
        repeat: Infinity,
        repeatType: "mirror",
        ease: "easeInOut",
      }}
      className="mx-auto w-40 text-[var(--color-accent)] sm:w-48"
      aria-hidden
    >
      <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full drop-shadow-lg">
        <rect x="24" y="40" width="152" height="88" rx="10" stroke="currentColor" strokeWidth="3" className="fill-white/5" />
        <path d="M44 68h112M44 88h72" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        <path d="M160 120 L180 140" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <circle cx="178" cy="142" r="6" fill="currentColor" />
        <path d="M52 120 L72 100" stroke="var(--color-danger)" strokeWidth="3" strokeLinecap="round" />
        <path d="M96 118 L118 96" stroke="var(--color-danger)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

export default function ServerError500({ error, reset }: ServerError500Props) {
  const locale = useLocale();
  const t = useTranslations("errors.serverError");
  const reduce = useReducedMotion();
  const [isPending, startTransition] = useTransition();
  const [detailsOpen, setDetailsOpen] = useState(process.env.NODE_ENV === "development");
  const statusUrl = process.env.NEXT_PUBLIC_STATUS_PAGE_URL;

  const onRetry = () => {
    startTransition(() => {
      reset();
    });
  };

  return (
    <div className="relative isolate flex min-h-full flex-col items-center justify-center overflow-hidden bg-[var(--color-primary)] px-4 py-16 dark:bg-[var(--color-bg)]">
      <div className="relative z-[1] flex max-w-lg flex-col items-center text-center">
        <BrokenServerGraphic />

        <p
          className="error-500-shake mt-6 font-bold leading-none tracking-tight text-[clamp(4rem,10vw,8rem)] text-[var(--color-danger)]"
          aria-hidden
        >
          500
        </p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: reduce ? 0 : 0.15 }}
          className="mt-6"
        >
          <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-white dark:text-[var(--color-text)] sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-white/75 dark:text-[var(--color-text-muted)]">
            {t("subtitle")}
          </p>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.25 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onRetry}
            disabled={isPending}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95 disabled:pointer-events-none disabled:opacity-60"
          >
            <FaRedo className={isPending ? "size-4 animate-spin" : "size-4"} aria-hidden />
            {t("retry")}
          </button>
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-[var(--color-accent)] hover:bg-white/10 dark:border-white/15 dark:text-[var(--color-text)] dark:hover:border-[var(--color-accent)]"
          >
            <FaHome className="size-4" aria-hidden />
            {t("backHome")}
          </Link>
        </motion.div>

        {process.env.NODE_ENV === "development" ? (
          <div className="mt-10 w-full max-w-xl text-left">
            <button
              type="button"
              onClick={() => setDetailsOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-black/20 px-4 py-3 text-sm font-medium text-white/90 dark:border-white/10 dark:bg-black/30 dark:text-[var(--color-text)]"
              aria-expanded={detailsOpen}
            >
              {t("details")}
              <span className="text-white/50" aria-hidden>
                {detailsOpen ? "−" : "+"}
              </span>
            </button>
            {detailsOpen ? (
              <pre
                className="mt-2 max-h-48 overflow-auto rounded-lg border border-white/10 bg-black/40 p-4 font-mono text-xs leading-relaxed text-red-200/90 dark:border-white/10 dark:bg-black/50 dark:text-red-200/80"
                tabIndex={0}
              >
                {error.message}
                {error.digest ? `\nDigest: ${error.digest}` : ""}
              </pre>
            ) : null}
          </div>
        ) : null}

        <p className="mt-10 max-w-md text-center text-sm text-white/55 dark:text-[var(--color-text-muted)]">
          {statusUrl ? (
            <>
              {t("statusHint")}{" "}
              <a
                href={statusUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-accent)] underline-offset-2 hover:underline"
              >
                {t("statusLink")}
              </a>
            </>
          ) : (
            t("statusHint")
          )}
        </p>
      </div>
    </div>
  );
}
