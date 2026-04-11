

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { locales } from "@/i18n";
import {
  getCaseBySlug,
  loadCaseStudiesDoc,
  loadCaseStudiesDocSync,
} from "@/lib/case-studies/load-cases";

type L = Record<string, string>;

function loc(o: L | undefined, locale: string): string {
  if (!o) return "";
  return o[locale] ?? o.az ?? o.en ?? o.ru ?? "";
}

export function generateStaticParams() {
  const doc = loadCaseStudiesDocSync();
  const out: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    for (const c of doc.cases ?? []) {
      out.push({ locale, slug: c.slug });
    }
  }
  return out;
}

export default async function CaseStudyPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const doc = await loadCaseStudiesDoc();
  const study = getCaseBySlug(doc, params.slug);
  if (!study) notFound();

  const { locale } = params;
  const back =
    locale === "en" ? "← All case studies" : locale === "ru" ? "← Все кейсы" : "← Bütün keislər";

  return (
    <article className="min-h-screen bg-white pb-20 pt-24 dark:bg-zinc-950 md:pt-28">
      <div className="mx-auto max-w-3xl px-4">
        <Link
          href={`/${locale}#case-studies`}
          className="mi-link text-sm font-semibold text-[var(--ds-color-accent)]"
        >
          {back}
        </Link>

        <header className="mt-8">
          <p className="text-sm font-bold uppercase tracking-wider text-[var(--ds-color-accent)]">
            {loc(study.industry, locale)}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--color-primary)] dark:text-white md:text-4xl">
            {loc(study.clientName, locale)}
          </h1>
          <p className="mt-3 text-lg text-[var(--color-text-muted)]">
            {loc(study.excerpt, locale)}
          </p>
        </header>

        {study.coverImage ? (
          <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl">
            <Image
              src={study.coverImage}
              alt=""
              fill
              className="object-cover"
              sizes="100vw"
              priority
              unoptimized={!study.coverImage.includes("unsplash.com")}
            />
          </div>
        ) : null}

        <div className="prose prose-slate mt-12 max-w-none dark:prose-invert">
          <h2 className="text-xl font-bold text-[var(--color-primary)] dark:text-white">
            {locale === "en" ? "Challenge" : locale === "ru" ? "Задача" : "Çətinlik"}
          </h2>
          <p className="text-[var(--color-text-muted)]">
            {loc(study.challenge, locale)}
          </p>
          <h2 className="mt-8 text-xl font-bold text-[var(--color-primary)] dark:text-white">
            {locale === "en" ? "Solution" : locale === "ru" ? "Решение" : "Həll"}
          </h2>
          <p className="text-[var(--color-text-muted)]">
            {loc(study.solution, locale)}
          </p>
          <h2 className="mt-8 text-xl font-bold text-[var(--color-primary)] dark:text-white">
            {locale === "en" ? "Results" : locale === "ru" ? "Результаты" : "Nəticələr"}
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-[var(--color-text-muted)]">
            {(study.results ?? []).map((r, i) => (
              <li key={i}>{loc(r, locale)}</li>
            ))}
          </ul>
          {study.tools && study.tools.length > 0 ? (
            <>
              <h2 className="mt-8 text-xl font-bold text-[var(--color-primary)] dark:text-white">
                {locale === "en" ? "Stack" : locale === "ru" ? "Инструменты" : "Alətlər"}
              </h2>
              <div className="flex flex-wrap gap-2">
                {study.tools.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-[#E2E8F0] px-3 py-1 text-sm dark:border-slate-600"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </>
          ) : null}
        </div>

        <div className="mt-12">
          <Link
            href={`/${locale}/contact`}
            className="inline-flex rounded-xl bg-[var(--ds-color-accent)] px-6 py-3 font-semibold text-[var(--ds-color-accent-fg)]"
          >
            {locale === "en"
              ? "Work together"
              : locale === "ru"
                ? "Обсудить проект"
                : "Birlikdə işləyək"}
          </Link>
        </div>
      </div>
    </article>
  );
}
