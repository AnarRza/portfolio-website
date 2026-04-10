// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Raw stack traces erode trust — calm recovery UI keeps users in the product narrative.
// ⚡ DESIGN DECISION: Editorial typography + two paths (retry home, reload) — no stack in production UI.
// 🔄 ALTERNATIVES: Next.js default error.tsx only (rejected: marketing needs branded fallback in boundaries).
// ♿ ACCESSIBILITY: `role="alert"` on message; buttons are real `<button>` with visible focus.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { defaultLocale } from "@/i18n/routing";

const linkSecondaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-ds-lg border border-border bg-elevated px-4 text-sm font-semibold text-foreground shadow-ds-sm transition-all duration-base ease-out hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export interface PrettyErrorFallbackProps {
  title?: string;
  message?: string;
  error?: Error | null;
  homeHref?: string;
  onRetry?: () => void;
  children?: ReactNode;
  className?: string;
}

/**
 * @pattern Error boundary UI — class boundary passes `reset` into `onRetry` when available.
 */
export function PrettyErrorFallback({
  title = "Something went wrong",
  message = "We couldn’t load this section. Your work is safe — try again in a moment.",
  error,
  homeHref = `/${defaultLocale}`,
  onRetry,
  children,
  className,
}: PrettyErrorFallbackProps) {
  return (
    <div
      className={cn(
        "flex min-h-[240px] flex-col items-center justify-center gap-4 rounded-ds-xl border border-border bg-elevated px-6 py-10 text-center shadow-ds-sm",
        className
      )}
      role="alert"
    >
      <div className="space-y-2">
        <h2 className="ds-text-h4 font-display text-foreground">{title}</h2>
        <p className="max-w-md text-sm text-muted">{message}</p>
        {process.env.NODE_ENV === "development" && error?.message ? (
          <pre className="mt-4 max-h-32 max-w-full overflow-auto rounded-ds bg-background p-3 text-left font-mono text-xs text-danger">
            {error.message}
          </pre>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry ? (
          <Button type="button" variant="primary" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
        <Link href={homeHref} className={linkSecondaryClass}>
          Go home
        </Link>
      </div>
      {children}
    </div>
  );
}
