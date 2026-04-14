// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Async feedback (save, upload, API errors) must be non-blocking yet noticeable.
// ⚡ DESIGN DECISION: Stacked bottom-right, token-driven borders (semantic tint), dismiss control.
// 🔄 ALTERNATIVES: Sonner / react-hot-toast (rejected: Step 1 keeps provider in-repo).
// ♿ ACCESSIBILITY: `role="status"` for success/info; `role="alert"` for error/warning; live region polite.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/lib/cn";

export type ToastTone = "success" | "error" | "warning" | "info";

export interface ToastProps {
  tone: ToastTone;
  title: string;
  subtitle?: string;
  /** Extra guidance; error/warning show expandable “Detallar”. */
  details?: string;
  onDismiss?: () => void;
  action?: ReactNode;
  /** Optional link action (e.g. session expired → login). */
  actionLink?: { label: string; href: string };
  className?: string;
}

const toneEmoji: Record<ToastTone, string> = {
  success: "✅",
  error: "❌",
  warning: "⚠️",
  info: "ℹ️",
};

const toneStyles: Record<ToastTone, string> = {
  success:
    "border-success/30 bg-elevated text-foreground shadow-ds-lg [&_.toast-accent]:bg-success",
  error: "border-danger/40 bg-elevated text-foreground shadow-ds-lg [&_.toast-accent]:bg-danger",
  warning:
    "border-warning/40 bg-elevated text-foreground shadow-ds-lg [&_.toast-accent]:bg-warning",
  info: "border-border bg-elevated text-foreground shadow-ds-lg [&_.toast-accent]:bg-accent",
};

/**
 * @pattern Atomic toast row — `ToastProvider` maps queue → `<Toast />`.
 */
export function Toast({
  tone,
  title,
  subtitle,
  details,
  onDismiss,
  action,
  actionLink,
  className,
}: ToastProps) {
  const role = tone === "error" || tone === "warning" ? "alert" : "status";
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const showDetailsToggle =
    !!details &&
    details.trim().length > 0 &&
    (tone === "error" || tone === "warning");

  return (
    <div
      role={role}
      aria-live={tone === "error" || tone === "warning" ? "assertive" : "polite"}
      className={cn(
        "animate-ds-fade-in relative flex max-w-sm min-w-[280px] items-start gap-3 rounded-ds-lg border p-4",
        toneStyles[tone],
        className,
      )}
    >
      <span
        className="toast-accent mt-0.5 h-10 w-1 shrink-0 rounded-full"
        aria-hidden
      />
      <div className="min-w-0 flex-1 text-left text-sm leading-snug">
        <p className="font-semibold text-foreground">
          <span className="mr-1.5 font-normal" aria-hidden>
            {toneEmoji[tone]}
          </span>
          {title}
        </p>
        {subtitle ? (
          <p className="mt-1 text-muted [&_+_*]:mt-2">{subtitle}</p>
        ) : null}
        {showDetailsToggle ? (
          <div className="mt-2">
            <button
              type="button"
              className="text-xs font-semibold text-primary underline-offset-2 hover:underline"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Detallar ▲" : "Detallar ▼"}
            </button>
            {open ? (
              <div
                id={detailsId}
                className="mt-2 border-t border-border pt-2 text-xs leading-relaxed text-muted whitespace-pre-line"
              >
                {details}
              </div>
            ) : null}
          </div>
        ) : details && !showDetailsToggle ? (
          <p className="mt-2 text-xs text-muted whitespace-pre-line">{details}</p>
        ) : null}
        {actionLink ? (
          <div className="mt-2">
            <Link
              href={actionLink.href}
              className="text-sm font-semibold text-primary underline-offset-2 hover:underline"
            >
              {actionLink.label}
            </Link>
          </div>
        ) : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Bağla"
          className="shrink-0 rounded-ds px-2 py-1 text-sm font-semibold text-subtle hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
