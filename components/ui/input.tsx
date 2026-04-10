// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Forms are the main conversion surface — consistent validation chrome reduces anxiety and errors.
// ⚡ DESIGN DECISION: Icon slot + `error`/`success` variants map to semantic CSS vars (not raw red/green hex in JSX).
// 🔄 ALTERNATIVES: Floating labels only (rejected: harder with i18n + long translations); unstyled headless (rejected: we need a default premium look).
// ♿ ACCESSIBILITY: Visible `<label>` or `aria-label`; `aria-invalid`; error in `role="alert"`; `aria-describedby` links help + error.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

export type InputVariant = "default" | "error" | "success";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  successMessage?: string;
  /** Renders inside the field on the left (e.g. search icon) */
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  variant?: InputVariant;
  inputClassName?: string;
  className?: string;
}

function fieldVariant(variant: InputVariant, hasError: boolean, ok: boolean) {
  if (hasError) return "border-danger ring-danger/20";
  if (ok) return "border-success ring-success/20";
  return "border-border focus-visible:border-accent focus-visible:ring-accent/25";
}

/**
 * @pattern Controlled-friendly `forwardRef` input — parent owns value for validation libraries (Zod, RHF).
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    successMessage,
    leftSlot,
    rightSlot,
    variant = "default",
    id,
    className,
    inputClassName,
    disabled,
    required,
    "aria-label": ariaLabel,
    ...props
  },
  ref
) {
  const uid = useId();
  const inputId = id ?? (props.name ? String(props.name) : `field-${uid}`);
  const errId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const effectiveVariant: InputVariant = error
    ? "error"
    : successMessage
      ? "success"
      : variant;
  const describedBy =
    [hint ? hintId : null, error ? errId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={cn("w-full space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="ds-text-caption block font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="text-danger" aria-hidden>
              {" "}
              *
            </span>
          )}
        </label>
      )}
      <div
        className={cn(
          "flex min-h-11 items-center gap-2 rounded-ds-lg border bg-elevated px-3 transition-colors duration-fast",
          "ring-2 ring-transparent focus-within:ring-offset-0",
          fieldVariant(effectiveVariant, Boolean(error), Boolean(successMessage)),
          disabled && "cursor-not-allowed opacity-60"
        )}
      >
        {leftSlot && (
          <span className="shrink-0 text-muted" aria-hidden>
            {leftSlot}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-label={!label ? ariaLabel : undefined}
          className={cn(
            "min-w-0 flex-1 bg-transparent py-2.5 text-base text-foreground placeholder:text-subtle outline-none sm:text-sm",
            inputClassName
          )}
          {...props}
        />
        {rightSlot && <span className="shrink-0 text-muted">{rightSlot}</span>}
      </div>
      {hint && !error && (
        <p id={hintId} className="ds-text-caption text-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className="ds-text-caption text-danger">
          {error}
        </p>
      )}
      {successMessage && !error && (
        <p className="ds-text-caption text-success">{successMessage}</p>
      )}
    </div>
  );
});
