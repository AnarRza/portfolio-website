// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 Process steps — SiteConfig `process.steps` (server-resolved).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useLocale } from "next-intl";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { cn } from "@/lib/cn";

import type { ProcessDoc } from "@/lib/marketing/default-home-data";
import { DEFAULT_PROCESS } from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

function loc(o: L | undefined, locale: string): string {
  if (!o) return "";
  return o[locale as keyof L] ?? o.az ?? o.en ?? o.ru ?? "";
}

export default function Process({ doc }: { doc: ProcessDoc }) {
  const locale = useLocale();
  const { ref: revealRef, isVisible: revealVisible } = useScrollReveal<HTMLDivElement>({});

  const steps = doc.steps?.length ? doc.steps : DEFAULT_PROCESS.steps;
  const overline = doc.overline ?? DEFAULT_PROCESS.overline;
  const title = doc.title ?? DEFAULT_PROCESS.title;
  const subtitle = doc.subtitle ?? DEFAULT_PROCESS.subtitle;

  return (
    <section
      id="process"
      className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
      aria-labelledby="process-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div
          ref={revealRef}
          className={cn("reveal-up", revealVisible && "visible")}
        >
          {overline && loc(overline as L, locale) ? (
            <p className="marketing-overline mb-3 text-center md:text-left">
              {loc(overline as L, locale)}
            </p>
          ) : null}
          <h2
            id="process-heading"
            className="marketing-section-h2 mb-4 text-center md:text-left"
          >
            {loc(title as L, locale) ||
              (locale === "en" ? "How I work" : locale === "ru" ? "Как я работаю" : "Necə işləyirəm?")}
          </h2>
          {subtitle && loc(subtitle as L, locale) ? (
            <p className="mx-auto mb-12 max-w-2xl text-center text-[var(--color-text-muted)] md:mx-0 md:text-left">
              {loc(subtitle as L, locale)}
            </p>
          ) : null}

          <ol className="relative grid gap-8 md:grid-cols-5 md:gap-4">
            {steps.map((step, idx) => (
              <li
                key={idx}
                className="relative flex flex-col rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 dark:border-slate-700 dark:bg-zinc-900"
              >
                {idx < steps.length - 1 ? (
                  <div
                    className="absolute left-1/2 top-full z-0 hidden h-8 w-px -translate-x-1/2 bg-[#E2E8F0] dark:bg-slate-600 md:block md:left-full md:top-1/2 md:h-px md:w-[calc(100%-1.25rem)] md:translate-x-0 md:-translate-y-1/2"
                    aria-hidden
                  />
                ) : null}
                <span className="mb-3 text-2xl" aria-hidden>
                  {step.icon || `${idx + 1}`}
                </span>
                <span className="mb-1 text-xs font-bold text-[var(--ds-color-accent)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-bold text-[var(--color-primary)] dark:text-white">
                  {loc(step.title as L, locale)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {loc(step.description as L, locale)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
