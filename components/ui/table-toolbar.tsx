// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Dense tables fail without search — users scan by keyword before sort.
// ⚡ DESIGN DECISION: Debounce-free controlled input — parent debounces if API-backed (avoids surprise latency in UI kit).
// 🔄 ALTERNATIVES: Built-in debounce (rejected: magic delay harms local-only filters).
// ♿ ACCESSIBILITY: Search field has visible label via `label` prop; `role="search"` on container.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Input } from "@/components/ui/input";

export interface TableToolbarProps {
  searchLabel?: string;
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  /** Filters, export, column toggles */
  end?: ReactNode;
  className?: string;
}

/**
 * @pattern Controlled filter bar — compose above `<Table>`; filter logic stays in parent.
 */
export function TableToolbar({
  searchLabel = "Filter rows",
  searchPlaceholder = "Search…",
  searchValue,
  onSearchChange,
  end,
  className,
}: TableToolbarProps) {
  return (
    <div
      role="search"
      className={cn(
        "flex flex-col gap-3 rounded-ds-lg border border-border bg-elevated p-3 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="min-w-[200px] max-w-md flex-1">
        <Input
          label={searchLabel}
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      {end ? <div className="flex flex-wrap items-center gap-2">{end}</div> : null}
    </div>
  );
}
