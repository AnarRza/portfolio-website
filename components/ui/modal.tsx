// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Confirmations, editors, and media viewers need focus containment — users must not tab “behind” the dialog.
// ⚡ DESIGN DECISION: Lightweight modal without Radix — `createPortal` + Escape + scroll lock keeps bundle small.
// 🔄 ALTERNATIVES: `@radix-ui/react-dialog` (rejected for Step 1 bundle); native `<dialog>` (rejected: inconsistent scroll lock across browsers).
// ♿ ACCESSIBILITY: `role="dialog"` `aria-modal` `aria-labelledby`; initial focus on first control; restore focus on close.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import {
  useEffect,
  useRef,
  useId,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  footer?: ReactNode;
}

/**
 * @pattern Headless shell + slots (`children`, `footer`) — consumer owns form state inside.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
  footer,
}: ModalProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    const root = panelRef.current;
    const focusable = root.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const prev = document.activeElement as HTMLElement | null;
    first?.focus();
    return () => prev?.focus?.();
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-4"
      style={{ zIndex: "var(--ds-z-modal)" }}
    >
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-[var(--ds-color-overlay)] backdrop-blur-[2px] transition-opacity duration-base"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cn(
          "relative z-10 max-h-[min(90vh,720px)] w-full max-w-lg overflow-y-auto rounded-ds-xl border border-border bg-elevated p-6 shadow-ds-xl",
          className
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="ds-text-h5 text-foreground">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 ds-text-caption text-subtle">
                {description}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </Button>
        </div>
        <div className="text-foreground">{children}</div>
        {footer && (
          <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
