/**
 * @file CaseStudiesPageClient.tsx
 * @description Client shell for `/case-studies` index: stats, filters, masonry grid, load-more, empty states.
 */

"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CaseStudiesEmptyState } from "@/components/public/case-studies/CaseStudiesEmptyState";
import { CaseStudiesStatsBar } from "@/components/public/case-studies/CaseStudiesStatsBar";
import { CaseStudyCardSkeleton } from "@/components/public/case-studies/CaseStudyCardSkeleton";
import { CaseStudyFilters } from "@/components/public/case-studies/CaseStudyFilters";
import { CaseStudyGrid } from "@/components/public/case-studies/CaseStudyGrid";
import { useToast } from "@/components/ToastProvider";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Initial = {
  data: PublicCaseStudyCard[];
  nextCursor: string | null;
  filterOptions: { services: string[]; industries: string[] };
};

function averageMetricDisplay(items: PublicCaseStudyCard[]): string {
  const nums: number[] = [];
  for (const it of items) {
    const raw = it.metricsPreview[0]?.value;
    if (!raw) continue;
    const n = Number.parseFloat(raw.replace(/[^\d.,-]/g, "").replace(",", "."));
    if (Number.isFinite(n)) nums.push(n);
  }
  if (nums.length === 0) return "—";
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
  if (avg >= 100) return `${Math.round(avg)}%`;
  return `${avg.toFixed(1)}`;
}

function filterItemsBySearch(
  items: PublicCaseStudyCard[],
  q: string,
): PublicCaseStudyCard[] {
  const s = q.trim().toLowerCase();
  if (!s) return items;
  return items.filter((c) => {
    const hay = [c.title, c.summary, c.client, c.industry, c.services.join(" ")]
      .join(" ")
      .toLowerCase();
    return hay.includes(s);
  });
}

export function CaseStudiesPageClient({
  locale,
  initial,
  isAdminSession,
}: {
  locale: string;
  initial: Initial;
  isAdminSession: boolean;
}) {
  const t = useTranslations("caseStudies");
  const { toast } = useToast();
  const [items, setItems] = useState(initial.data);
  const [nextCursor, setNextCursor] = useState(initial.nextCursor);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [industry, setIndustry] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOptions] = useState(initial.filterOptions);
  const [staggerFrom, setStaggerFrom] = useState(0);
  const skipDebouncedFetch = useRef(true);

  const serviceParam = useMemo(
    () => selectedServices.join(","),
    [selectedServices],
  );

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      p.set("locale", locale);
      p.set("limit", "12");
      if (serviceParam) p.set("service", serviceParam);
      if (industry) p.set("industry", industry);
      const res = await fetch(`/api/case-studies?${p.toString()}`);
      const j = (await res.json()) as Initial & { error?: string };
      if (!res.ok) {
        toast(j.error ?? t("loadError"), "error");
        return;
      }
      setItems(j.data);
      setNextCursor(j.nextCursor);
      setStaggerFrom(0);
    } finally {
      setLoading(false);
    }
  }, [industry, locale, serviceParam, t, toast]);

  useEffect(() => {
    if (skipDebouncedFetch.current) {
      skipDebouncedFetch.current = false;
      return;
    }
    const id = window.setTimeout(() => {
      void reload();
    }, 380);
    return () => window.clearTimeout(id);
  }, [industry, serviceParam, reload]);

  const loadMore = async () => {
    if (!nextCursor) return;
    setLoadingMore(true);
    const startIndex = items.length;
    try {
      const p = new URLSearchParams();
      p.set("locale", locale);
      p.set("limit", "12");
      p.set("cursor", nextCursor);
      if (serviceParam) p.set("service", serviceParam);
      if (industry) p.set("industry", industry);
      const res = await fetch(`/api/case-studies?${p.toString()}`);
      const j = (await res.json()) as Initial & { error?: string };
      if (!res.ok) {
        toast(j.error ?? t("loadError"), "error");
        return;
      }
      setStaggerFrom(startIndex);
      setItems((prev) => [...prev, ...j.data]);
      setNextCursor(j.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  };

  const toggleService = (s: string) => {
    setSelectedServices((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  };

  const visibleItems = useMemo(
    () => filterItemsBySearch(items, searchQuery),
    [items, searchQuery],
  );

  const hasApiFilters = selectedServices.length > 0 || !!industry;
  const filterActiveCount =
    selectedServices.length + (industry ? 1 : 0) + (searchQuery.trim() ? 1 : 0);

  const projectDisplay = `${items.length}${nextCursor ? "+" : ""}`;

  const avgResult = useMemo(() => averageMetricDisplay(items), [items]);

  const clearAllFilters = () => {
    setSelectedServices([]);
    setIndustry("");
    setSearchQuery("");
  };

  const filterLoading = loading && !loadingMore;

  return (
    <div>
      <CaseStudiesStatsBar
        projectDisplay={projectDisplay}
        industryCount={filterOptions.industries.length}
        serviceCount={filterOptions.services.length}
        avgResultLabel={avgResult}
        labels={{
          projects: t("statsProjects"),
          industries: t("statsIndustries"),
          services: t("statsServices"),
          avg: t("statsAvg"),
        }}
        regionAriaLabel={t("statsBarAria")}
      />

      <CaseStudyFilters
        services={filterOptions.services}
        industries={filterOptions.industries}
        selectedServices={selectedServices}
        industry={industry}
        searchQuery={searchQuery}
        onToggleService={toggleService}
        onSelectAllServices={() => setSelectedServices([])}
        onIndustry={setIndustry}
        onSearchChange={setSearchQuery}
        onClear={clearAllFilters}
        filterBadgeText={
          filterActiveCount > 0 ? t("filterBadge", { count: filterActiveCount }) : ""
        }
        labels={{
          services: t("filtersServices"),
          industry: t("industry"),
          allServices: t("filtersAllServices"),
          allIndustries: t("filtersAllIndustries"),
          searchPlaceholder: t("searchPlaceholder"),
          clearFiltersAria: t("clearFiltersAria"),
          scrollLeftAria: t("scrollLeftAria"),
          scrollRightAria: t("scrollRightAria"),
          filtersRegion: t("filtersRegion"),
        }}
      />

      {filterLoading ? (
        <div className="columns-1 gap-6 md:columns-2 xl:columns-3" aria-busy="true">
          {[0, 1, 2].map((k) => (
            <div key={k} className="mb-6 break-inside-avoid">
              <CaseStudyCardSkeleton />
            </div>
          ))}
        </div>
      ) : items.length === 0 && !hasApiFilters && !searchQuery.trim() ? (
        <CaseStudiesEmptyState
          variant="global"
          title={t("emptyGlobalTitle")}
          description={t("emptyGlobalDescription")}
          adminHint={isAdminSession ? t("emptyGlobalAdminHint") : undefined}
          adminHref={isAdminSession ? `/${locale}/admin/case-studies` : undefined}
          adminLinkLabel={isAdminSession ? t("emptyGlobalAdminLink") : undefined}
        />
      ) : items.length === 0 && hasApiFilters ? (
        <CaseStudiesEmptyState
          variant="filtered"
          title={t("emptyFilteredTitle")}
          description={t("emptyFilteredDescription")}
          clearLabel={t("clearFilters")}
          onClear={clearAllFilters}
        />
      ) : items.length > 0 && visibleItems.length === 0 ? (
        <CaseStudiesEmptyState
          variant="search"
          title={t("emptySearchTitle")}
          description={t("emptySearchDescription")}
          clearLabel={t("clearSearch")}
          onClear={() => setSearchQuery("")}
        />
      ) : (
        <CaseStudyGrid
          locale={locale}
          items={visibleItems}
          ctaLabel={t("ctaCard")}
          staggerFrom={staggerFrom}
        />
      )}

      {nextCursor ? (
        <div className="mt-12 flex flex-col items-center gap-4">
          <button
            type="button"
            className="inline-flex min-h-[48px] min-w-[12rem] items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-8 text-sm font-semibold text-[var(--color-text)] shadow-sm transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] disabled:pointer-events-none disabled:opacity-50 dark:border-white/15 dark:bg-white/5"
            disabled={loadingMore}
            onClick={() => void loadMore()}
          >
            {loadingMore ? t("loadingMore") : t("loadMore")}
          </button>
          {loadingMore ? (
            <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
              {[0, 1, 2].map((k) => (
                <div key={k} className="mb-6 break-inside-avoid">
                  <CaseStudyCardSkeleton />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : items.length > 0 && !nextCursor && !filterLoading && !loadingMore ? (
        <p
          className="mt-10 text-center text-[clamp(0.8rem,1.3vw,0.9rem)] font-medium text-[var(--color-text-muted)]"
          style={{ fontSize: "clamp(0.8rem, 1.3vw, 0.9rem)" }}
        >
          {t("allLoaded")}
        </p>
      ) : null}
    </div>
  );
}
