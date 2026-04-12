/**
 * @file BlogIndexFilters.tsx
 * @description Sticky tag pills, search, and sort for blog index.
 */

"use client";

import { FaSearch } from "react-icons/fa";

import { cn } from "@/lib/cn";

type SortMode = "new" | "popular";

type Props = {
  tags: string[];
  activeTag: string;
  onTag: (tag: string) => void;
  search: string;
  onSearchChange: (v: string) => void;
  sort: SortMode;
  onSort: (s: SortMode) => void;
  labels: {
    allTags: string;
    sortNew: string;
    sortPopular: string;
    searchPlaceholder: string;
    tagScrollHint: string;
  };
};

function Pill({
  active,
  children,
  ...rest
}: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "shrink-0 rounded-full px-3.5 py-2 text-[clamp(0.7rem,1.1vw,0.8125rem)] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] min-h-[40px]",
        active
          ? "bg-[var(--color-accent)] text-[var(--ds-color-accent-fg)] shadow-sm"
          : "border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-text)] dark:border-white/15",
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function BlogIndexFilters({
  tags,
  activeTag,
  onTag,
  search,
  onSearchChange,
  sort,
  onSort,
  labels,
}: Props) {
  return (
    <div
      className="sticky z-30 mb-8 rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)]/90 p-4 shadow-md backdrop-blur-[12px] dark:border-white/10 dark:bg-[#0a0f1e]/90 md:p-5"
      style={{ top: "max(3.5rem, env(safe-area-inset-top))" }}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <p className="sr-only">{labels.tagScrollHint}</p>
          <div className="flex gap-2 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Pill active={activeTag === ""} onClick={() => onTag("")} aria-pressed={activeTag === ""}>
              {labels.allTags}
            </Pill>
            {tags.map((t) => (
              <Pill key={t} active={activeTag === t} onClick={() => onTag(t)} aria-pressed={activeTag === t}>
                {t}
              </Pill>
            ))}
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto lg:shrink-0">
          <div
            className="inline-flex rounded-xl border border-[var(--color-border)] p-1 dark:border-white/15"
            role="group"
            aria-label="Sort"
          >
            <button
              type="button"
              onClick={() => onSort("new")}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-semibold transition-colors min-h-[40px] sm:text-sm",
                sort === "new"
                  ? "bg-[var(--color-accent)] text-[var(--ds-color-accent-fg)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
              )}
            >
              {labels.sortNew}
            </button>
            <button
              type="button"
              onClick={() => onSort("popular")}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-semibold transition-colors min-h-[40px] sm:text-sm",
                sort === "popular"
                  ? "bg-[var(--color-accent)] text-[var(--ds-color-accent-fg)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
              )}
            >
              {labels.sortPopular}
            </button>
          </div>

          <label className="relative block min-w-[min(100%,16rem)] flex-1">
            <span className="sr-only">{labels.searchPlaceholder}</span>
            <FaSearch
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] pl-10 pr-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 dark:border-white/15 dark:bg-white/5"
              autoComplete="off"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
