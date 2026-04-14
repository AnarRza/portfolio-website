

"use client";

import { useLocale } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";
import type { ProcessDoc, ProcessStep } from "@/lib/marketing/default-home-data";
import { DEFAULT_PROCESS } from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

function loc(o: L | undefined, locale: string): string {
  if (!o) return "";
  return o[locale as keyof L] ?? o.az ?? o.en ?? o.ru ?? "";
}

function stepNum(step: ProcessStep, idx: number): string {
  const n =
    typeof step.number === "number" && step.number > 0
      ? step.number
      : idx + 1;
  return String(n).padStart(2, "0");
}

export default function Process({ doc }: { doc: ProcessDoc }) {
  const locale = useLocale();
  const reduce = useReducedMotion();
  const steps = doc.steps?.length ? doc.steps : DEFAULT_PROCESS.steps;
  const overline = doc.overline ?? DEFAULT_PROCESS.overline;
  const title = doc.title ?? DEFAULT_PROCESS.title;
  const subtitle = doc.subtitle ?? DEFAULT_PROCESS.subtitle;

  const motionProps = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, x: i % 2 === 0 ? -40 : 40 },
          whileInView: { opacity: 1, x: 0 },
          viewport: { once: true, margin: "-100px" },
          transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section
      id="process"
      className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
      aria-labelledby="process-heading"
    >
      <div className="mx-auto max-w-6xl">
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
            (locale === "en"
              ? "How I work"
              : locale === "ru"
                ? "Как я работаю"
                : "Necə işləyirəm?")}
        </h2>
        {subtitle && loc(subtitle as L, locale) ? (
          <p className="mx-auto mb-12 max-w-2xl text-center text-[var(--color-text-muted)] md:mx-0 md:text-left">
            {loc(subtitle as L, locale)}
          </p>
        ) : null}

        {/* Mobile: vertical timeline */}
        <ol className="relative space-y-10 lg:hidden">
          <div
            className="absolute bottom-2 left-[1.15rem] top-2 w-0.5 bg-[var(--color-accent)]/25"
            aria-hidden
          />
          {steps.map((step, i) => (
            <motion.li
              key={`m-${stepNum(step, i)}-${i}`}
              className="relative flex gap-5 pl-1"
              {...motionProps(i)}
            >
              <div className="relative z-[1] flex shrink-0 justify-center">
                <div
                  className="flex size-14 items-center justify-center rounded-2xl border border-[var(--color-accent)]/25 bg-[var(--color-accent)]/10 text-2xl dark:bg-[var(--color-accent)]/15"
                  aria-hidden
                >
                  {step.icon || "·"}
                </div>
              </div>
              <div className="min-w-0 pt-0.5">
                <span className="mb-1 block font-mono text-xs font-bold text-[var(--color-accent)]">
                  {stepNum(step, i)}
                </span>
                <h3 className="text-lg font-bold text-[var(--color-primary)] dark:text-white">
                  {loc(step.title as L, locale)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {loc(step.description as L, locale)}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>

        {/* Desktop: zig-zag */}
        <div className="hidden space-y-16 lg:block lg:space-y-24">
          {steps.map((step, i) => (
            <motion.div
              key={`d-${stepNum(step, i)}-${i}`}
              className={cn(
                "flex flex-col items-center gap-8 lg:flex-row lg:gap-16",
                i % 2 === 1 ? "lg:flex-row-reverse" : "",
              )}
              {...motionProps(i)}
            >
              <div className="flex w-full justify-center lg:w-1/2">
                <div className="relative inline-flex">
                  <span
                    className="pointer-events-none absolute -left-4 -top-8 select-none font-black text-[8rem] leading-none text-[var(--color-accent)] opacity-[0.07] dark:opacity-[0.12]"
                    aria-hidden
                  >
                    {stepNum(step, i)}
                  </span>
                  <div
                    className="relative z-10 flex size-24 items-center justify-center rounded-2xl border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 text-4xl dark:bg-[var(--color-accent)]/15"
                    aria-hidden
                  >
                    {step.icon || "·"}
                  </div>
                </div>
              </div>
              <div className="w-full text-center lg:w-1/2 lg:text-left">
                <span className="mb-2 block font-mono text-sm font-semibold text-[var(--color-accent)]">
                  {stepNum(step, i)}
                </span>
                <h3 className="mb-3 text-2xl font-bold text-[var(--color-primary)] dark:text-white">
                  {loc(step.title as L, locale)}
                </h3>
                <p className="leading-relaxed text-[var(--color-text-muted)]">
                  {loc(step.description as L, locale)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
