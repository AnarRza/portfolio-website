/**
 * @file CaseStudyFilters.tsx
 * @description Sticky glass filter bar: services, industry pills, search, active count, horizontal scroll controls.
 */

"use client";

import { FaChevronLeft, FaChevronRight, FaSearch, FaTimes } from "react-icons/fa";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

type Props = {
  services: string[];
  industries: string[];
  selectedServices: string[];
  industry: string;
  searchQuery: string;
  onToggleService: (s: string) => void;
  onSelectAllServices: () => void;
  onIndustry: (v: string) => void;
  onSearchChange: (v: string) => void;
  onClear: () => void;
  filterBadgeText: string;
  labels: {
    services: string;
    industry: string;
    allServices: string;
    allIndustries: string;
    searchPlaceholder: string;
    clearFiltersAria: string;
    scrollLeftAria: string;
    scrollRightAria: string;
    filtersRegion: string;
  };
};

function useScrollEdge(ref: React.RefObject<HTMLDivElement | null>) {
  const [canL, setCanL] = useState(false);
  const [canR, setCanR] = useState(false);

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanL(scrollLeft > 2);
    setCanR(scrollLeft + clientWidth < scrollWidth - 2);
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [ref, sync]);

  return { canL, canR, sync };
}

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
          : "border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-text)] dark:border-white/15 dark:hover:border-white/25",
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

function ScrollRow({
  groupAriaLabel,
  leftAria,
  rightAria,
  children,
}: {
  groupAriaLabel: string;
  leftAria: string;
  rightAria: string;
  children: React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const { canL, canR, sync } = useScrollEdge(scroller);

  const scrollByDir = (dir: -1 | 1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(280, el.clientWidth * 0.85), behavior: "smooth" });
    requestAnimationFrame(sync);
  };

  return (
    <div className="relative flex items-center gap-1">
      <button
        type="button"
        className={cn(
          "hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm motion-safe:transition-opacity dark:border-white/10 dark:bg-white/5 md:flex",
          !canL && "pointer-events-none opacity-30",
        )}
        aria-label={leftAria}
        onClick={() => scrollByDir(-1)}
      >
        <FaChevronLeft className="h-3 w-3" aria-hidden />
      </button>
      <div
        ref={scroller}
        className="flex min-w-0 flex-1 gap-2 overflow-x-auto scroll-smooth py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={groupAriaLabel}
      >
        {children}
      </div>
      <button
        type="button"
        className={cn(
          "hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-sm motion-safe:transition-opacity dark:border-white/10 dark:bg-white/5 md:flex",
          !canR && "pointer-events-none opacity-30",
        )}
        aria-label={rightAria}
        onClick={() => scrollByDir(1)}
      >
        <FaChevronRight className="h-3 w-3" aria-hidden />
      </button>
    </div>
  );
}

export function CaseStudyFilters({
  services,
  industries,
  selectedServices,
  industry,
  searchQuery,
  onToggleService,
  onSelectAllServices,
  onIndustry,
  onSearchChange,
  onClear,
  filterBadgeText,
  labels,
}: Props) {
  const allServicesActive = selectedServices.length === 0;

  return (
    <div
      className="sticky z-30 mb-8 rounded-2xl border border-[var(--color-border)]/80 bg-[var(--color-surface)]/90 py-4 pl-4 pr-3 shadow-md backdrop-blur-[12px] dark:border-white/10 dark:bg-[#0a0f1e]/90 md:px-5"
      style={{ top: "max(3.5rem, env(safe-area-inset-top))" }}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <p
              className="mb-2 text-[clamp(0.65rem,1vw,0.7rem)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
              style={{ fontSize: "clamp(0.65rem, 1vw, 0.7rem)" }}
            >
              {labels.services}
            </p>
            <ScrollRow
              groupAriaLabel={`${labels.filtersRegion}: ${labels.services}`}
              leftAria={labels.scrollLeftAria}
              rightAria={labels.scrollRightAria}
            >
              <Pill active={allServicesActive} onClick={onSelectAllServices} aria-pressed={allServicesActive}>
                {labels.allServices}
              </Pill>
              {services.map((s) => {
                const on = selectedServices.includes(s);
                return (
                  <Pill key={s} active={on} onClick={() => onToggleService(s)} aria-pressed={on}>
                    {s}
                  </Pill>
                );
              })}
            </ScrollRow>
          </div>

          <div>
            <p
              className="mb-2 text-[clamp(0.65rem,1vw,0.7rem)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
              style={{ fontSize: "clamp(0.65rem, 1vw, 0.7rem)" }}
            >
              {labels.industry}
            </p>
            <ScrollRow
              groupAriaLabel={`${labels.filtersRegion}: ${labels.industry}`}
              leftAria={labels.scrollLeftAria}
              rightAria={labels.scrollRightAria}
            >
              <Pill active={!industry} onClick={() => onIndustry("")} aria-pressed={!industry}>
                {labels.allIndustries}
              </Pill>
              {industries.map((i) => {
                const on = industry === i;
                return (
                  <Pill key={i} active={on} onClick={() => onIndustry(i)} aria-pressed={on}>
                    {i}
                  </Pill>
                );
              })}
            </ScrollRow>
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 lg:w-[min(100%,20rem)]">
          <label className="relative block">
            <span className="sr-only">{labels.searchPlaceholder}</span>
            <FaSearch
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] pl-10 pr-3 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 dark:border-white/15 dark:bg-white/5"
              autoComplete="off"
            />
          </label>

          {filterBadgeText ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/80 px-3 py-2 dark:border-white/10 dark:bg-white/5">
              <span
                className="text-[clamp(0.75rem,1.2vw,0.8125rem)] font-medium text-[var(--color-text)]"
                style={{ fontSize: "clamp(0.75rem, 1.2vw, 0.8125rem)" }}
              >
                {filterBadgeText}
              </span>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border)]/40 hover:text-[var(--color-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] dark:hover:bg-white/10"
                aria-label={labels.clearFiltersAria}
              >
                <FaTimes className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
