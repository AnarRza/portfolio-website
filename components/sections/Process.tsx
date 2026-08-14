"use client";

import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

import { Link } from "@/i18n/navigation";
import { FallbackIcon, serviceIcons, type ServiceIconKey } from "@/lib/icons/service-icons";
import type { ProcessSectionPublicPayload } from "@/lib/services/process.service";

type Locale = "az" | "en" | "ru";
type TriLang = { az: string; en: string; ru: string };
type Step = ProcessSectionPublicPayload["steps"][number];

function pick(v: TriLang, locale: Locale): string {
  return v[locale] || v.az;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useInView<T extends HTMLElement>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "-80px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, inView];
}

function StepIcon({ iconKey, className }: { iconKey: string; className?: string }) {
  const Icon =
    iconKey in serviceIcons ? serviceIcons[iconKey as ServiceIconKey] : FallbackIcon;
  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
}

function StepMeta({
  step,
  locale,
  showDuration,
  showDeliverable,
}: {
  step: Step;
  locale: Locale;
  showDuration: boolean;
  showDeliverable: boolean;
}) {
  const duration = pick(
    { az: step.durationAz ?? "", en: step.durationEn ?? "", ru: step.durationRu ?? "" },
    locale,
  );
  const deliverable = pick(
    {
      az: step.deliverableAz ?? "",
      en: step.deliverableEn ?? "",
      ru: step.deliverableRu ?? "",
    },
    locale,
  );
  const showD = showDuration && duration;
  const showDel = showDeliverable && deliverable;
  if (!showD && !showDel) return null;

  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-slate-500 dark:text-slate-400">
      {showD ? <span>{duration}</span> : null}
      {showD && showDel ? <span aria-hidden>·</span> : null}
      {showDel ? <span>{deliverable}</span> : null}
    </p>
  );
}

function TimelineList({
  steps,
  locale,
  showStepNumbers,
  showConnector,
  showDuration,
  showDeliverable,
  inView,
  reducedMotion,
}: {
  steps: Step[];
  locale: Locale;
  showStepNumbers: boolean;
  showConnector: boolean;
  showDuration: boolean;
  showDeliverable: boolean;
  inView: boolean;
  reducedMotion: boolean;
}) {
  return (
    <ol className="relative space-y-10 md:space-y-12">
      {showConnector ? (
        <div
          className="absolute bottom-4 left-4 top-4 w-px origin-top bg-neutral-200 transition-transform duration-700 ease-out dark:bg-neutral-800"
          style={{
            transform: reducedMotion || inView ? "scaleY(1)" : "scaleY(0)",
          }}
          aria-hidden
        />
      ) : null}
      {steps.map((step, i) => {
        const title = pick({ az: step.titleAz, en: step.titleEn ?? "", ru: step.titleRu ?? "" }, locale);
        const description = pick(
          { az: step.descriptionAz, en: step.descriptionEn ?? "", ru: step.descriptionRu ?? "" },
          locale,
        );
        return (
          <li
            key={step.id}
            className="relative flex gap-5 transition-all duration-500 ease-out"
            style={
              reducedMotion
                ? undefined
                : {
                    opacity: inView ? 1 : 0,
                    transform: inView ? "translateY(0)" : "translateY(16px)",
                    transitionDelay: `${i * 80}ms`,
                  }
            }
          >
            <div
              className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-xs font-bold text-[var(--color-accent)] dark:border-neutral-700 dark:bg-zinc-950"
              aria-hidden
            >
              {showStepNumbers ? String(step.number).padStart(2, "0") : null}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div
                className="mb-3 flex size-11 items-center justify-center rounded-ds-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                aria-hidden
              >
                <StepIcon iconKey={step.iconKey} className="size-[22px]" />
              </div>
              <h3 className="font-sans text-lg font-semibold leading-snug text-[var(--color-primary)] dark:text-white">
                {title}
              </h3>
              <p className="mt-1.5 font-sans text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                {description}
              </p>
              <StepMeta
                step={step}
                locale={locale}
                showDuration={showDuration}
                showDeliverable={showDeliverable}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function StepperGrid({
  steps,
  locale,
  columnsDesktop,
  showStepNumbers,
  showConnector,
  showDuration,
  showDeliverable,
  inView,
  reducedMotion,
}: {
  steps: Step[];
  locale: Locale;
  columnsDesktop: number;
  showStepNumbers: boolean;
  showConnector: boolean;
  showDuration: boolean;
  showDeliverable: boolean;
  inView: boolean;
  reducedMotion: boolean;
}) {
  const styleId = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      <style>{`
        .process-stepper-${styleId} {
          display: grid;
          grid-template-columns: 1fr;
          grid-auto-rows: 1fr;
        }
        @media (min-width: 1024px) {
          .process-stepper-${styleId} {
            grid-template-columns: repeat(${columnsDesktop}, minmax(0, 1fr));
          }
        }
      `}</style>
      <ol className={`process-stepper-${styleId} gap-x-8 gap-y-10`}>
        {steps.map((step, i) => {
          const title = pick({ az: step.titleAz, en: step.titleEn ?? "", ru: step.titleRu ?? "" }, locale);
          const description = pick(
            { az: step.descriptionAz, en: step.descriptionEn ?? "", ru: step.descriptionRu ?? "" },
            locale,
          );
          const isLast = i === steps.length - 1;
          return (
            <li
              key={step.id}
              className="relative flex flex-col text-left transition-all duration-500 ease-out"
              style={
                reducedMotion
                  ? undefined
                  : {
                      opacity: inView ? 1 : 0,
                      transform: inView ? "translateY(0)" : "translateY(16px)",
                      transitionDelay: `${i * 80}ms`,
                    }
              }
            >
              {showConnector && !isLast ? (
                <div
                  className="absolute left-14 right-[-2rem] top-[1.375rem] hidden h-px bg-neutral-200 lg:block dark:bg-neutral-800"
                  aria-hidden
                />
              ) : null}
              <div className="mb-3 flex items-center gap-2">
                <div
                  className="flex size-11 shrink-0 items-center justify-center rounded-ds-2xl bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                  aria-hidden
                >
                  <StepIcon iconKey={step.iconKey} className="size-[22px]" />
                </div>
                {showStepNumbers ? (
                  <span className="text-xs font-bold text-[var(--color-accent)]" aria-hidden>
                    {String(step.number).padStart(2, "0")}
                  </span>
                ) : null}
              </div>
              <h3 className="font-sans text-lg font-semibold leading-snug text-[var(--color-primary)] dark:text-white">
                {title}
              </h3>
              <p className="mt-1.5 font-sans text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                {description}
              </p>
              <StepMeta
                step={step}
                locale={locale}
                showDuration={showDuration}
                showDeliverable={showDeliverable}
              />
            </li>
          );
        })}
      </ol>
    </>
  );
}

export default function Process({ data }: { data: ProcessSectionPublicPayload }) {
  const locale = useLocale() as Locale;
  const reducedMotion = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const { settings, steps } = data;

  if (!settings.isSectionVisible || steps.length === 0) {
    return null;
  }

  const eyebrow = pick(
    { az: settings.eyebrowAz, en: settings.eyebrowEn ?? "", ru: settings.eyebrowRu ?? "" },
    locale,
  );
  const heading = pick(
    { az: settings.headingAz, en: settings.headingEn ?? "", ru: settings.headingRu ?? "" },
    locale,
  );
  const subheading = pick(
    {
      az: settings.subheadingAz ?? "",
      en: settings.subheadingEn ?? "",
      ru: settings.subheadingRu ?? "",
    },
    locale,
  );
  const ctaLabel = pick(
    { az: settings.ctaLabelAz ?? "", en: settings.ctaLabelEn ?? "", ru: settings.ctaLabelRu ?? "" },
    locale,
  );

  return (
    <section
      id="process"
      className="section-padding-x section-padding-y bg-white dark:bg-zinc-950"
      aria-labelledby="process-heading"
    >
      <div className="mx-auto max-w-6xl" ref={ref}>
        {eyebrow ? (
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
            {eyebrow}
          </p>
        ) : null}
        <h2
          id="process-heading"
          className="marketing-section-h2 font-sans mb-4 mt-3 text-left"
        >
          {heading}
        </h2>
        {subheading ? (
          <p className="mb-10 max-w-2xl font-sans text-[var(--color-text-muted)] md:mb-14">
            {subheading}
          </p>
        ) : (
          <div className="mb-10 md:mb-14" />
        )}

        {settings.layoutMode === "STEPPER" ? (
          <StepperGrid
            steps={steps}
            locale={locale}
            columnsDesktop={settings.columnsDesktop}
            showStepNumbers={settings.showStepNumbers}
            showConnector={settings.showConnector}
            showDuration={settings.showDuration}
            showDeliverable={settings.showDeliverable}
            inView={inView}
            reducedMotion={reducedMotion}
          />
        ) : (
          <TimelineList
            steps={steps}
            locale={locale}
            showStepNumbers={settings.showStepNumbers}
            showConnector={settings.showConnector}
            showDuration={settings.showDuration}
            showDeliverable={settings.showDeliverable}
            inView={inView}
            reducedMotion={reducedMotion}
          />
        )}

        {settings.ctaUrl && ctaLabel ? (
          <div className="mt-10 md:mt-14">
            <Link
              href={settings.ctaUrl}
              className="inline-flex items-center rounded-ds-lg bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {ctaLabel}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
