"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";

type ErrorLayoutProps = {
  children: React.ReactNode;
  /** When set, overrides useLocale() for links (e.g. tests) */
  localeOverride?: string;
};

/**
 * Shared chrome for error / not-found pages: minimal nav, scrollable body, footer.
 * Full-viewport layer so it sits above the marketing header from the locale layout.
 */
export function ErrorLayout({ children, localeOverride }: ErrorLayoutProps) {
  const intlLocale = useLocale();
  const locale = localeOverride ?? intlLocale;
  const t = useTranslations("errors.layout");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const year = new Date().getFullYear();

  return (
    <div className="fixed inset-0 z-[400] flex flex-col overflow-hidden bg-[var(--color-primary)] text-white dark:bg-[var(--color-bg)] dark:text-[var(--color-text)]">
      <header className="shrink-0 border-b border-white/10 px-4 py-3 dark:border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link
            href={`/${locale}`}
            className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-tight text-white transition-opacity hover:opacity-90 dark:text-[var(--color-text)]"
            aria-label={t("logoAria")}
          >
            Portfolio
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={`/${locale}`}
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white dark:text-[var(--color-text-muted)] dark:hover:bg-white/5 dark:hover:text-[var(--color-text)]"
            >
              {t("homeNav")}
            </Link>
            <ThemeToggle variant="home" className="text-white dark:text-[var(--color-text)]" />
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">{children}</div>

      <footer className="shrink-0 border-t border-white/10 px-4 py-4 text-center text-xs text-white/50 dark:border-white/10 dark:text-[var(--color-text-muted)]">
        <p>{t("copyright", { year })}</p>
      </footer>
    </div>
  );
}
