// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Leads, posts, and logs are scanned in tables — typography + zebra contrast reduce eye strain.
// ⚡ DESIGN DECISION: Headless primitives + `SortableTh` helper — sort state stays in parent (CSV export reuse).
// 🔄 ALTERNATIVES: Full AG Grid (rejected: heavy for marketing admin Phase 1).
// ♿ ACCESSIBILITY: `<th scope="col">`; sort buttons expose `aria-sort`.
// 📎 COMPOSITION: Pair with `TableToolbar` (search) + `Pagination` for filterable, paged lists; `DataTable` adds selection/resize/export.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Table({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto rounded-ds-lg border border-border">
      <table className={cn("w-full border-collapse text-left text-sm", className)}>
        {children}
      </table>
    </div>
  );
}

export function THead({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <thead
      className={cn(
        "border-b border-border bg-[var(--ds-color-bg-muted)] text-xs font-semibold uppercase tracking-wide text-subtle",
        className
      )}
    >
      {children}
    </thead>
  );
}

export function TBody({ className, children }: { className?: string; children: ReactNode }) {
  return <tbody className={cn("divide-y divide-border", className)}>{children}</tbody>;
}

export function Tr({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <tr className={cn("hover:bg-[var(--ds-color-bg-muted)]/40", className)}>{children}</tr>
  );
}

export function Th({
  className,
  children,
  scope = "col",
  ...rest
}: ComponentPropsWithoutRef<"th">) {
  return (
    <th scope={scope} className={cn("px-4 py-3", className)} {...rest}>
      {children}
    </th>
  );
}

export function Td({ className, children }: { className?: string; children?: ReactNode }) {
  return <td className={cn("px-4 py-3 text-foreground", className)}>{children}</td>;
}

export type SortDir = "asc" | "desc" | null;

export interface SortableThProps {
  label: string;
  columnKey: string;
  sortKey: string | null;
  sortDir: SortDir;
  onSort: (key: string) => void;
  className?: string;
}

/**
 * @pattern Controlled sorting — parent owns `sortKey` / `sortDir` for DataTable + API fetch alignment.
 */
export function SortableTh({
  label,
  columnKey,
  sortKey,
  sortDir,
  onSort,
  className,
}: SortableThProps) {
  const active = sortKey === columnKey;
  const ariaSort =
    active && sortDir === "asc"
      ? "ascending"
      : active && sortDir === "desc"
        ? "descending"
        : "none";

  return (
    <Th className={className}>
      <button
        type="button"
        className="inline-flex items-center gap-1 font-semibold text-foreground"
        onClick={() => onSort(columnKey)}
        aria-sort={ariaSort}
      >
        {label}
        <span className="text-subtle" aria-hidden>
          {active ? (sortDir === "asc" ? "▲" : "▼") : "◇"}
        </span>
      </button>
    </Th>
  );
}
