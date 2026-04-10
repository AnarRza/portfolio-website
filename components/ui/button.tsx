// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Every CTA and form action needs consistent affordance, loading, and disabled states — avoids one-off gradient buttons that break brand trust.
// ⚡ DESIGN DECISION: Accent used only on `primary` and `danger`; `secondary` is neutral slate — “premium SaaS” restraint.
// 🔄 ALTERNATIVES: Icon-only ghost everywhere (rejected: marketing needs clear hierarchy); raw `<button className=…>` (rejected: duplicates loading/a11y).
// ♿ ACCESSIBILITY: `aria-busy` when loading; `disabled` removes from click; focus ring from global `:focus-visible`.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-accent-fg shadow-ds-sm hover:opacity-95 active:scale-[0.98]",
  secondary:
    "bg-elevated text-foreground border border-border shadow-ds-sm hover:bg-background",
  ghost:
    "bg-transparent text-foreground hover:bg-foreground/5 border border-transparent",
  danger:
    "bg-danger text-danger-fg shadow-ds-sm hover:opacity-95 active:scale-[0.98]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm gap-1.5 rounded-ds",
  md: "min-h-11 px-4 text-sm gap-2 rounded-ds-lg",
  lg: "min-h-12 px-6 text-base gap-2 rounded-ds-lg",
};

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

/**
 * @description Primary interactive control for marketing + admin surfaces.
 * @pattern Controlled props (`isLoading`) + uncontrolled native button — no compound children required for simple cases.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) {
    const isDisabled = disabled || isLoading;
    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-all duration-base ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-50",
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Spinner className="shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        {children && <span className="truncate">{children}</span>}
        {!isLoading && rightIcon && (
          <span className="shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);
