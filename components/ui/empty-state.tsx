"use client";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Empty lists feel like failures — guided recovery (CTA) restores momentum.
// ⚡ DESIGN DECISION: Neutral bordered card + illustration slot (SVG or image) + primary CTA.
// 🔄 ALTERNATIVES: Full-page empty (rejected: reusable inside tables/modals).
// ♿ ACCESSIBILITY: Heading level defaults to `h2` via `title`; description is paragraph text.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export interface EmptyStateProps {
  title: string;
  description?: string;
  /** Illustration, icon, or Lottie slot */
  media?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

/**
 * @pattern Stateless presentation — actions wired by parent (router.push, modal open).
 */
export function EmptyState({
  title,
  description,
  media,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-ds-xl border border-dashed border-border bg-elevated/50 px-6 py-12 text-center",
        className
      )}
      role="status"
    >
      {media ? (
        <div className="mb-4 flex max-h-40 w-full max-w-xs items-center justify-center text-subtle">
          {media}
        </div>
      ) : null}
      <h2 className="ds-text-h5 text-foreground">{title}</h2>
      {description ? <p className="mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {actionLabel && onAction ? (
          <Button type="button" variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
        {secondaryActionLabel && onSecondaryAction ? (
          <Button type="button" variant="secondary" onClick={onSecondaryAction}>
            {secondaryActionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
