

"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { cn } from "@/lib/cn";

import type { CaseStudiesFile } from "@/lib/case-studies/types";

type L = Record<string, string>;

type CaseFilter = "all" | "seo" | "content" | "paid_ads" | "social" | "email";

type CaseRow = NonNullable<CaseStudiesFile["cases"]>[number];

function loc(o: L | undefined, locale: string): string {
  if (!o) return "";
  return o[locale] ?? o.az ?? o.en ?? o.ru ?? "";
}

const TABS: { id: CaseFilter; az: string; en: string; ru: string }[] = [
  { id: "all", az: "Hamısı", en: "All", ru: "Все" },
  { id: "seo", az: "SEO", en: "SEO", ru: "SEO" },
  { id: "content", az: "Kontent", en: "Content", ru: "Контент" },
  { id: "paid_ads", az: "Ödənişli reklam", en: "Paid Ads", ru: "Реклама" },
  { id: "social", az: "Sosial", en: "Social", ru: "Соцсети" },
  { id: "email", az: "Email", en: "Email", ru: "Email" },
];

function tabLabel(id: CaseFilter, locale: string): string {
  const row = TABS.find((t) => t.id === id)!;
  return locale === "en" ? row.en : locale === "ru" ? row.ru : row.az;
}

function splitResultDisplay(text: string): { value: string; label: string } {
  const t = text.trim();
  const withSep = t.match(
    /^(\+?[\d.,]+%?|[\d.,]+%)(?:\s*[—\-–|]\s*|\s{2,})(.+)$/u,
  );
  if (withSep) return { value: withSep[1].trim(), label: withSep[2].trim() };
  const loose = t.match(/^(\+?[\d.,]+%|[\d.,]+%)(.+)$/u);
  if (loose && loose[2].trim().length > 0) {
    return { value: loose[1].trim(), label: loose[2].trim() };
  }
  return { value: t, label: "" };
}

function caseStudyHref(locale: string, slug: string): string {
  return `/${locale}/case-studies/${slug}`;
}

function caseCoverAlt(c: CaseRow, locale: string): string {
  const title = loc(c.excerpt as L | undefined, locale);
  const client = loc(c.clientName as L | undefined, locale);
  if (title && client) return `${title} — ${client}`;
  return title || client || "Case study";
}

export default function CaseStudies({ doc }: { doc: CaseStudiesFile }) {
  const locale = useLocale();
  const [filter, setFilter] = useState<CaseFilter>("all");
  const { ref: revealRef, isVisible: revealVisible } = useScrollReveal<HTMLDivElement>({});

  const cases = doc?.cases ?? [];
  const filtered = useMemo(() => {
    if (filter === "all") return cases;
    return cases.filter((c) => (c.filter || "") === filter);
  }, [cases, filter]);

  const featured =
    filtered.find((c) => c.featured) ?? filtered[0] ?? null;
  const rest = featured
    ? filtered.filter((c) => c.slug !== featured.slug)
    : [];

  const titleL = doc?.title as L | undefined;
  const subtitleL = doc?.subtitle as L | undefined;
  const overlineL = doc?.overline as L | undefined;

  if (cases.length === 0) {
    return (
      <section
        id="case-studies"
        className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
        aria-labelledby="case-studies-heading"
      >
        <div className="mx-auto max-w-6xl rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center dark:border-slate-600 dark:bg-zinc-900">
          <h2 id="case-studies-heading" className="marketing-section-h2 mb-2">
            {locale === "en" ? "Case studies" : locale === "ru" ? "Кейсы" : "Keislər"}
          </h2>
          <p className="text-[var(--color-text-muted)]">
            {locale === "en"
              ? "Case studies will appear here once added in the admin."
              : locale === "ru"
                ? "Кейсы появятся после настройки в админке."
                : "Admin paneldə keislər əlavə olunduqda burada görünəcək."}
          </p>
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
          <header className="mb-10 text-center md:mb-12 md:text-left">
            <p className="marketing-overline mb-3">
              {loc(overlineL, locale) ||
                (locale === "en"
                  ? "CASE STUDIES"
                  : locale === "ru"
                    ? "КЕЙСЫ"
                    : "CASE STUDY")}
            </p>
            <h2
              id="case-studies-heading"
              className="marketing-section-h2 mb-4 text-balance"
            >
              {loc(titleL, locale) ||
                (locale === "en" ? "Case studies" : locale === "ru" ? "Кейсы" : "Keislər")}
            </h2>
            {subtitleL && loc(subtitleL, locale) ? (
              <p className="mx-auto max-w-2xl text-[var(--color-text-muted)] md:mx-0">
                {loc(subtitleL, locale)}
              </p>
            ) : null}
          </header>

          <div
            className="mb-10 flex flex-wrap justify-center gap-2 md:justify-start"
            role="tablist"
            aria-label="Case study categories"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={filter === t.id}
                onClick={() => setFilter(t.id)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm ${
                  filter === t.id
                    ? "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)]"
                    : "bg-[#F1F5F9] text-[var(--color-text-muted)] dark:bg-zinc-800"
                }`}
              >
                {tabLabel(t.id, locale)}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[var(--color-text-muted)]">
              {locale === "en"
                ? "No case studies in this category."
                : locale === "ru"
                  ? "Нет кейсов в этой категории."
                  : "Bu kateqoriyada case study yoxdur."}
            </p>
          ) : null}

          {featured ? (
            <article className="group cs-featured mb-10 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(15,23,42,0.1)] dark:border-slate-700 dark:bg-zinc-900 dark:shadow-none dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.35)]">
              <div className="flex min-h-[280px] flex-col lg:min-h-[400px] lg:flex-row">
                <Link
                  href={caseStudyHref(locale, featured.slug)}
                  className="relative block min-h-[240px] w-full overflow-hidden lg:min-h-0 lg:w-[60%]"
                >
                  {featured.coverImage ? (
                    <Image
                      src={featured.coverImage}
                      alt={caseCoverAlt(featured, locale)}
                      fill
                      className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      unoptimized={!featured.coverImage.includes("unsplash.com")}
                      priority
                    />
                  ) : (
                    <div className="flex h-full min-h-[240px] items-center justify-center bg-gradient-to-br from-slate-200 to-slate-100 text-slate-500 dark:from-zinc-800 dark:to-zinc-900">
                      Case study
                    </div>
                  )}
                </Link>
                <div className="flex w-full flex-col justify-center border-t border-[#E2E8F0] p-6 dark:border-slate-700 lg:w-[40%] lg:border-l lg:border-t-0 lg:p-8 xl:p-10">
                  <span className="inline-flex w-fit rounded-full bg-[var(--ds-color-accent-muted)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--color-accent)]">
                    {loc(featured.industry as L | undefined, locale)}
                  </span>
                  <p className="mt-4 text-sm text-[var(--color-text-muted)]">
                    {loc(featured.clientName as L | undefined, locale)}
                  </p>
                  <h3 className="font-display mt-2 text-[clamp(1.35rem,3vw,2rem)] font-bold leading-tight tracking-tight text-[var(--color-primary)] dark:text-white">
                    <Link
                      href={caseStudyHref(locale, featured.slug)}
                      className="hover:text-[var(--ds-color-accent)] focus-visible:rounded-md focus-visible:outline-none"
                    >
                      {loc(featured.excerpt as L | undefined, locale) ||
                        loc(featured.clientName as L | undefined, locale)}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-2 text-base leading-relaxed text-[var(--color-text-muted)]">
                    {loc(featured.challenge as L | undefined, locale)}
                  </p>
                  {featured.results && featured.results.length > 0 ? (
                    <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
                      {featured.results.slice(0, 3).map((r, i) => {
                        const raw = loc(r as L, locale);
                        const { value, label } = splitResultDisplay(raw);
                        return (
                          <li key={i} className="min-w-[5.5rem]">
                            <div className="text-xl font-bold tabular-nums text-[var(--color-accent)] md:text-2xl">
                              {value}
                            </div>
                            {label ? (
                              <div className="mt-1 max-w-[11rem] text-xs font-medium leading-snug text-[var(--color-text-muted)]">
                                {label}
                              </div>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                  <Link
                    href={caseStudyHref(locale, featured.slug)}
                    className="mt-8 inline-flex w-fit min-h-[44px] items-center rounded-xl border border-[#E2E8F0] bg-transparent px-5 py-2.5 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white dark:border-slate-600 dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-[#0f172a]"
                  >
                    {locale === "en"
                      ? "View case study →"
                      : locale === "ru"
                        ? "К кейсу →"
                        : "Ətraflı bax →"}
                  </Link>
                </div>
              </div>
            </article>
          ) : null}

          {rest.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {rest.map((c) => (
                <Link
                  key={c.slug}
                  href={caseStudyHref(locale, c.slug)}
                  className="group cs-grid-card flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] dark:border-slate-700 dark:bg-zinc-900 dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.35)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    {c.coverImage ? (
                      <Image
                        src={c.coverImage}
                        alt={caseCoverAlt(c, locale)}
                        fill
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        unoptimized={!c.coverImage.includes("unsplash.com")}
                      />
                    ) : (
                      <div className="flex h-full min-h-[160px] items-center justify-center bg-slate-100 text-slate-500 dark:bg-zinc-800">
                        Case
                      </div>
                    )}
                    <span className="absolute left-3 top-3 z-[2] rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)] shadow-sm dark:bg-zinc-900/95 dark:text-[var(--ds-color-accent)]">
                      {loc(c.industry as L | undefined, locale)}
                    </span>
                    <div
                      className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-gradient-to-t from-[#0a0f1e]/95 via-[#0a0f1e]/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      aria-hidden
                    >
                      <span className="rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md">
                        {locale === "en"
                          ? "View →"
                          : locale === "ru"
                            ? "Смотреть →"
                            : "Bax →"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-[var(--color-primary)] dark:text-white">
                      {loc(c.clientName as L | undefined, locale)}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--color-text-muted)]">
                      {loc(c.excerpt as L | undefined, locale) ||
                        loc(c.challenge as L | undefined, locale)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
