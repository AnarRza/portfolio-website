

"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { useScrollReveal } from "@/hooks/useScrollReveal";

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

export default function CaseStudies({ doc }: { doc: CaseStudiesFile }) {
  const locale = useLocale();
  const [filter, setFilter] = useState<CaseFilter>("all");
  const revealRef = useScrollReveal<HTMLDivElement>({});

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

  const cta =
    locale === "en" ? "View case study" : locale === "ru" ? "Кейс" : "Ətraflı bax";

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
          <h2
            id="case-studies-heading"
            className="marketing-section-h2 mb-2 text-[var(--color-primary)] dark:text-white"
          >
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
        <div ref={revealRef} className="reveal">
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
            <article className="mb-8 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-sm dark:border-slate-700 dark:bg-zinc-900 md:grid md:grid-cols-2">
              <Link
                href={`/${locale}/case-studies/${featured.slug}`}
                className="relative block aspect-video md:aspect-auto md:min-h-[280px]"
              >
                {featured.coverImage ? (
                  <Image
                    src={featured.coverImage}
                    alt=""
                    fill
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 hover:scale-[1.02]"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    unoptimized={!featured.coverImage.includes("unsplash.com")}
                  />
                ) : (
                  <div className="flex h-full min-h-[200px] items-center justify-center bg-gradient-to-br from-slate-200 to-slate-100 text-slate-500 dark:from-zinc-800 dark:to-zinc-900">
                    Case study
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase text-[var(--ds-color-accent)] dark:bg-zinc-900">
                  {loc(featured.industry as L | undefined, locale)}
                </span>
              </Link>
              <div className="flex flex-col justify-center p-6 md:p-8">
                <p className="text-sm font-bold text-[var(--color-primary)] dark:text-white">
                  {loc(featured.clientName as L | undefined, locale)}
                </p>
                <h3 className="mt-2 text-2xl font-bold leading-tight text-[var(--color-primary)] dark:text-white">
                  <Link
                    href={`/${locale}/case-studies/${featured.slug}`}
                    className="hover:underline"
                  >
                    {loc(featured.excerpt as L | undefined, locale) ||
                      loc(featured.clientName as L | undefined, locale)}
                  </Link>
                </h3>
                <p className="mt-3 line-clamp-3 text-sm text-[var(--color-text-muted)]">
                  {loc(featured.challenge as L | undefined, locale)}
                </p>
                {featured.results && featured.results.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {featured.results.slice(0, 3).map((r, i) => (
                      <li
                        key={i}
                        className="rounded-lg bg-white px-2 py-1 text-xs font-semibold text-[var(--color-primary)] dark:bg-zinc-800 dark:text-white"
                      >
                        {loc(r as L, locale)}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link
                  href={`/${locale}/case-studies/${featured.slug}`}
                  className="mi-link mt-6 inline-flex w-fit font-semibold text-[var(--ds-color-accent)]"
                >
                  {cta} →
                </Link>
              </div>
            </article>
          ) : null}

          {rest.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {rest.map((c) => (
                <article
                  key={c.slug}
                  className="group mi-card-interactive flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-700 dark:bg-zinc-900"
                >
                  <Link
                    href={`/${locale}/case-studies/${c.slug}`}
                    className="relative aspect-video overflow-hidden"
                  >
                    {c.coverImage ? (
                      <Image
                        src={c.coverImage}
                        alt=""
                        fill
                        className="object-cover transition duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        unoptimized={!c.coverImage.includes("unsplash.com")}
                      />
                    ) : (
                      <div className="flex h-full min-h-[160px] items-center justify-center bg-slate-100 text-slate-500 dark:bg-zinc-800">
                        Case
                      </div>
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-bold uppercase text-[var(--ds-color-accent)]">
                      {loc(c.industry as L | undefined, locale)}
                    </span>
                    <h3 className="mt-1 text-lg font-bold text-[var(--color-primary)] dark:text-white">
                      <Link
                        href={`/${locale}/case-studies/${c.slug}`}
                        className="hover:text-[var(--ds-color-accent)]"
                      >
                        {loc(c.clientName as L | undefined, locale)}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--color-text-muted)]">
                      {loc(c.excerpt as L | undefined, locale) ||
                        loc(c.challenge as L | undefined, locale)}
                    </p>
                    <Link
                      href={`/${locale}/case-studies/${c.slug}`}
                      className="mi-link mt-auto pt-4 text-sm font-semibold text-[var(--ds-color-accent)]"
                    >
                      {cta} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
