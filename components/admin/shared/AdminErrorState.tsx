"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export interface AdminErrorStateProps {
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}

/**
 * Inline empty/error surface for admin data fetching (replaces silent failure + endless spinner).
 */
export function AdminErrorState({
  title,
  description,
  action,
  className,
}: AdminErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border border-danger/30 bg-danger/5 p-6 text-left dark:border-danger/40 dark:bg-danger/10",
        className,
      )}
    >
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm text-muted">{description}</p>
      {action ? (
        <div className="mt-4">
          <Button type="button" size="sm" variant="secondary" onClick={action.onClick}>
            {action.label}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
