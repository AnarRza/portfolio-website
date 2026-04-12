/**
 * @file FeaturedCaseStudies.tsx
 * @description Homepage case study rail backed by Prisma `featured` + `PUBLISHED` rows.
 *
 * WHY: Replaces legacy JSON marketing doc for this section per product direction.
 * HOW: Server passes `items`; empty state mirrors prior marketing empty UX.
 * ALTERNATIVES: Keep CMS JSON (rejected: task requires DB-backed featured list).
 *
 * @dependencies next-intl, @/components/public/case-studies/CaseStudyGrid
 * @sideEffects none
 */

"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useScrollReveal } from "@/hooks/useScrollReveal";

import { CaseStudyGrid } from "@/components/public/case-studies/CaseStudyGrid";
import { cn } from "@/lib/cn";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

export default function FeaturedCaseStudies({
  items,
}: {
  items: PublicCaseStudyCard[];
}) {
  const locale = useLocale();
  const t = useTranslations("caseStudies");
  const { ref: revealRef, isVisible: revealVisible } = useScrollReveal<HTMLDivElement>({});

  if (!items.length) {
    return (
      <section
        id="case-studies"
        className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
        aria-labelledby="case-studies-heading"
      >
        <div className="mx-auto max-w-6xl rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center dark:border-slate-600 dark:bg-zinc-900">
          <h2 id="case-studies-heading" className="marketing-section-h2 mb-2">
            {t("title")}
          </h2>
          <p className="text-[var(--color-text-muted)]">{t("emptyHome")}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="case-studies"
      className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
      aria-labelledby="case-studies-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div
          ref={revealRef}
          className={cn("reveal-up", revealVisible && "visible")}
        >
          <header className="mb-10 flex flex-col gap-4 text-center md:flex-row md:items-end md:justify-between md:text-left">
            <div>
              <p className="marketing-overline mb-3">{t("overline")}</p>
              <h2
                id="case-studies-heading"
                className="marketing-section-h2 text-balance"
              >
                {t("title")}
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-[var(--color-text-muted)] md:mx-0">
                {t("subtitle", { count: items.length })}
              </p>
            </div>
            <Link
              href={`/${locale}/case-studies`}
              className="inline-flex justify-center rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
            >
              {t("viewAll")}
            </Link>
          </header>
          <CaseStudyGrid
            locale={locale}
            items={items}
            ctaLabel={t("ctaCard")}
          />
        </div>
      </div>
    </section>
  );
}
