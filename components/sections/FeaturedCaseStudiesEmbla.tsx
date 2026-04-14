"use client";

import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

function useCountUp(target: number, active: boolean, durationMs: number): number {
  const [v, setV] = useState(0);
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!active) return;
    if (reduce) {
      setV(target);
      return;
    }
    let start: number | null = null;
    let frame = 0;
    const step = (t: number) => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / durationMs);
      setV(Math.floor(target * p));
      if (p < 1) frame = requestAnimationFrame(step);
      else setV(target);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, active, durationMs, reduce]);

  return v;
}

function MetricCell({
  m,
  i,
  run,
}: {
  m: PublicCaseStudyCard["metricsPreview"][0];
  i: number;
  run: boolean;
}) {
  const n = Number.parseInt(String(m.value).replace(/\D/g, ""), 10);
  const hasNum = !Number.isNaN(n) && /^\d/.test(String(m.value));
  const c = useCountUp(hasNum ? n : 0, run && hasNum, 900 + i * 120);
  return (
    <div className="rounded-lg border border-white/10 bg-black/25 px-2 py-2 text-center backdrop-blur-sm">
      <div className="text-lg font-bold tabular-nums text-white md:text-xl">
        {hasNum ? (
          <>
            {c}
            {m.suffix ?? ""}
          </>
        ) : (
          <>
            {m.value}
            {m.suffix ?? ""}
          </>
        )}
      </div>
      <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-white/55">
        {m.label}
      </div>
    </div>
  );
}

function MetricTriplet({
  items,
  run,
}: {
  items: PublicCaseStudyCard["metricsPreview"];
  run: boolean;
}) {
  return (
    <div className="mt-4 grid grid-cols-3 gap-2">
      {items.slice(0, 3).map((m, i) => (
        <MetricCell key={`${m.label}-${i}`} m={m} i={i} run={run} />
      ))}
    </div>
  );
}

export default function FeaturedCaseStudiesEmbla({
  items,
  showAdminCta,
}: {
  items: PublicCaseStudyCard[];
  showAdminCta: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations("caseStudies");
  const reduce = useReducedMotion();
  const [runMetrics, setRunMetrics] = useState(false);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: items.length > 1,
    skipSnaps: false,
    dragFree: false,
  });

  const [selected, setSelected] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [paused, setPaused] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setSelected(emblaApi.selectedScrollSnap());
      setCanPrev(emblaApi.canScrollPrev());
      setCanNext(emblaApi.canScrollNext());
    };
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") scrollPrev();
      if (e.key === "ArrowRight") scrollNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scrollPrev, scrollNext]);

  useEffect(() => {
    if (!emblaApi || items.length <= 1 || reduce || paused) return;
    const id = window.setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);
    return () => window.clearInterval(id);
  }, [emblaApi, items.length, reduce, paused]);

  useEffect(() => {
    setRunMetrics(true);
  }, []);

  if (!items.length) {
    if (!showAdminCta) return null;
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
          <p className="mb-6 text-[var(--color-text-muted)]">{t("emptyHome")}</p>
          <Link
            href={`/${locale}/admin/case-studies/new`}
            className="mi-btn inline-flex rounded-xl bg-[var(--ds-color-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--ds-color-accent-fg)]"
          >
            {locale === "en"
              ? "Add case study"
              : locale === "ru"
                ? "Добавить кейс"
                : "Case study əlavə et"}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      id="case-studies"
      className="section-padding-x section-padding-y relative overflow-hidden bg-white dark:bg-zinc-950"
      aria-labelledby="case-studies-heading"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.4] motion-reduce:opacity-0 dark:opacity-[0.25]" aria-hidden>
        <div className="home-case-studies-mesh absolute inset-0" />
      </div>
      <div className="relative z-[1] mx-auto max-w-[100vw]">
        <header className="section-padding-x mb-10 flex max-w-6xl flex-col gap-4 text-center md:flex-row md:items-end md:justify-between md:text-left">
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
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-end">
            <button
              type="button"
              onClick={scrollPrev}
              disabled={!canPrev}
              className="rounded-full border border-[#E2E8F0] p-2.5 text-lg transition hover:border-primary disabled:opacity-40 dark:border-slate-600"
              aria-label="Previous"
            >
              ←
            </button>
            <button
              type="button"
              onClick={scrollNext}
              disabled={!canNext}
              className="rounded-full border border-[#E2E8F0] p-2.5 text-lg transition hover:border-primary disabled:opacity-40 dark:border-slate-600"
              aria-label="Next"
            >
              →
            </button>
            <Link
              href={`/${locale}/case-studies`}
              className="ml-2 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-primary"
            >
              {t("viewAll")}
            </Link>
          </div>
        </header>

        <div
          className="overflow-hidden pl-4 md:pl-[max(1rem,calc((100vw-72rem)/2))]"
          ref={emblaRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="flex touch-pan-y gap-4">
            {items.map((card) => {
              const href = `/${locale}/case-studies/${card.slug}`;
              const cover = card.coverImage?.trim();
              const remote = cover ? /^https?:\/\//i.test(cover) : false;
              return (
                <div
                  key={card.id}
                  className="min-w-0 shrink-0 grow-0 basis-[70vw] sm:basis-[65vw] md:basis-[60vw] lg:basis-[55vw]"
                >
                  <motion.article
                    className="group relative flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-zinc-900 text-white shadow-xl dark:border-slate-700"
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  >
                    <Link href={href} className="relative block aspect-[16/10] w-full overflow-hidden">
                      {cover ? (
                        <Image
                          src={cover}
                          alt=""
                          fill
                          className="object-cover transition duration-700 group-hover:scale-[1.04]"
                          sizes="70vw"
                          priority={false}
                          unoptimized={remote}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-600/40 to-cyan-600/30 text-lg font-semibold">
                          {card.title}
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80">
                          <span>{card.client}</span>
                          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white">
                            {card.industry}
                          </span>
                        </div>
                        <h3 className="line-clamp-2 text-2xl font-bold leading-tight md:text-3xl">
                          {card.title}
                        </h3>
                        <MetricTriplet items={card.metricsPreview} run={runMetrics} />
                        <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--ds-color-accent)]">
                          {t("ctaCard")} →
                        </span>
                      </div>
                    </Link>
                  </motion.article>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              className={cn(
                "size-2.5 rounded-full transition",
                i === selected ? "bg-[var(--ds-color-accent)]" : "bg-slate-300 dark:bg-slate-600",
              )}
              aria-label={`Slide ${i + 1}`}
              aria-current={i === selected}
              onClick={() => emblaApi?.scrollTo(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
