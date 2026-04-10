// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Compact status labels (New, Pro, Beta, SEO fixed) without stealing vertical rhythm from headings.
// ⚡ DESIGN DECISION: Semantic colors map to CSS vars — custom variant allows brand one-offs from admin tokens later.
// 🔄 ALTERNATIVES: Colored dot + text only (rejected: too subtle in dense admin tables).
// ♿ ACCESSIBILITY: Use `span` with text content; for live status pair with `aria-label` on parent row.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { type HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "default"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "outline"
  | "custom";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const styles: Record<BadgeVariant, string> = {
  default:
    "bg-[var(--ds-color-bg-muted)] text-foreground border border-border",
  accent:
    "bg-[var(--ds-color-bg-muted)] text-accent border border-[color-mix(in_srgb,var(--ds-color-accent)_35%,var(--ds-color-border))]",
  success:
    "bg-[var(--ds-color-bg-muted)] text-success border border-[color-mix(in_srgb,var(--ds-color-success)_40%,var(--ds-color-border))]",
  warning:
    "bg-[var(--ds-color-bg-muted)] text-warning border border-[color-mix(in_srgb,var(--ds-color-warning)_40%,var(--ds-color-border))]",
  danger:
    "bg-[var(--ds-color-bg-muted)] text-danger border border-[color-mix(in_srgb,var(--ds-color-danger)_40%,var(--ds-color-border))]",
  outline: "bg-transparent text-foreground border border-border",
  custom: "bg-transparent",
};

/**
 * @pattern Stateless presentation component — no internal state.
 */
export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-ds px-2 py-0.5 text-xs font-semibold uppercase tracking-wide",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
