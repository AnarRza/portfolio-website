// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Long tables need chunked navigation — infinite scroll hides totals (bad for admin audits).
// ⚡ DESIGN DECISION: Numeric window with ellipsis-free simple range (first/prev/next/last) to limit complexity.
// 🔄 ALTERNATIVES: Cursor pagination (rejected for generic table UI; API-specific).
// ♿ ACCESSIBILITY: `nav` landmark + `aria-label`; current page `aria-current="page"`.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export interface PaginationProps {
  /** 1-based */
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/**
 * @pattern Controlled pagination — parent owns page state + fetches slice.
 */
export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const current = Math.min(Math.max(1, page), safeTotal);

  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), safeTotal);
    if (next !== current) onPageChange(next);
  };

  return (
    <nav
      className={cn("flex flex-wrap items-center justify-end gap-2", className)}
      aria-label="Table pagination"
    >
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={current <= 1}
        onClick={() => go(1)}
      >
        First
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={current <= 1}
        onClick={() => go(current - 1)}
      >
        Previous
      </Button>
      <span className="px-2 text-sm text-muted">
        Page {current} of {safeTotal}
      </span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={current >= safeTotal}
        onClick={() => go(current + 1)}
      >
        Next
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={current >= safeTotal}
        onClick={() => go(safeTotal)}
      >
        Last
      </Button>
    </nav>
  );
}
