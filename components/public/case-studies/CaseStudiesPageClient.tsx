/**
 * @file CaseStudiesPageClient.tsx
 * @description Client shell for `/case-studies` index: filters, stagger grid, load-more cursor.
 *
 * WHY: Cursor pagination and pill filters need browser state while first page can SSR.
 * HOW: `fetch(/api/case-studies?...)` appends rows when `nextCursor` is present.
 * ALTERNATIVES: Full RSC pagination links (rejected: “load more” UX requested).
 *
 * @dependencies next-intl, @/components/public/case-studies/*
 * @sideEffects public read API
 */

"use client";

import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";

import { CaseStudyFilters } from "@/components/public/case-studies/CaseStudyFilters";
import { CaseStudyGrid } from "@/components/public/case-studies/CaseStudyGrid";
import { useToast } from "@/components/ToastProvider";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Initial = {
  data: PublicCaseStudyCard[];
  nextCursor: string | null;
  filterOptions: { services: string[]; industries: string[] };
};

export function CaseStudiesPageClient({
  locale,
  initial,
}: {
  locale: string;
  initial: Initial;
}) {
  const t = useTranslations("caseStudies");
  const { toast } = useToast();
  const [items, setItems] = useState(initial.data);
  const [nextCursor, setNextCursor] = useState(initial.nextCursor);
  const [loading, setLoading] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [industry, setIndustry] = useState("");
  const [filterOptions] = useState(initial.filterOptions);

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
    } finally {
      setLoading(false);
    }
  }, [industry, locale, serviceParam, t, toast]);

  const loadMore = async () => {
    if (!nextCursor) return;
    setLoading(true);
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
      setItems((prev) => [...prev, ...j.data]);
      setNextCursor(j.nextCursor);
    } finally {
      setLoading(false);
    }
  };

  const toggleService = (s: string) => {
    setSelectedServices((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  };

  return (
    <div>
      <CaseStudyFilters
        services={filterOptions.services}
        industries={filterOptions.industries}
        selectedServices={selectedServices}
        industry={industry}
        onToggleService={toggleService}
        onIndustry={setIndustry}
        onClear={() => {
          setSelectedServices([]);
          setIndustry("");
        }}
        labels={{
          clear: t("clearFilters"),
          industry: t("industry"),
        }}
      />
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          disabled={loading}
          onClick={() => void reload()}
        >
          {t("applyFilters")}
        </button>
      </div>
      {!items.length ? (
        <p className="py-16 text-center text-muted">{t("emptyFiltered")}</p>
      ) : (
        <CaseStudyGrid locale={locale} items={items} ctaLabel={t("ctaCard")} />
      )}
      {nextCursor ? (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            className="rounded-xl border border-border px-6 py-3 text-sm font-semibold hover:border-primary disabled:opacity-50"
            disabled={loading}
            onClick={() => void loadMore()}
          >
            {loading ? "…" : t("loadMore")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
