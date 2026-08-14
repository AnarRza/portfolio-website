"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

type L = { az?: string; en?: string; ru?: string };

function loc(item: any, locale: string, field: string): string {
  if (!item) return "";
  return item[`${field}${locale === 'ru' ? 'Ru' : locale === 'en' ? 'En' : 'Az'}`] || item[`${field}Az`] || "";
}

function useCountUp(
  target: number,
  active: boolean,
  durationMs: number,
): number {
  const [v, setV] = useState(0);
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!active) return;
    if (reduceMotion) {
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
  }, [target, active, durationMs, reduceMotion]);

  return v;
}

export default function MetricsCounter({ 
  section, 
  items 
}: { 
  section: any; 
  items: any[]; 
}) {
  const locale = useLocale();
  const wrapRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef(false);
  const [run, setRun] = useState(false);

  useLayoutEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.log("[MetricsCounter] rendering", items?.length, "cells");
    }
  }, [items?.length]);

  const trigger = () => {
    if (!firedRef.current) {
      firedRef.current = true;
      setRun(true);
    }
  };

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    if (rect.top < vh * 1.05 && rect.bottom > -80) {
      trigger();
    }
  }, [items?.length]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) trigger();
      },
      { threshold: 0.08, rootMargin: "0px 0px 10% 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [items?.length]);

  if (!section?.isActive || !items || items.length === 0) {
    return null;
  }

  const eyebrow = loc(section, locale, 'eyebrow');
  const title = loc(section, locale, 'title');
  const description = loc(section, locale, 'description');

  return (
    <section
      className="section-padding-x section-padding-y metrics-dark-section relative overflow-hidden"
      aria-labelledby="metrics-heading"
    >
      <div className="relative z-[1] mx-auto max-w-6xl">
        {(eyebrow || title || description) && (
          <div className="mb-12 text-center md:mb-16">
            {eyebrow && (
              <span className="mb-4 inline-block rounded-full bg-accent/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-accent md:text-sm">
                {eyebrow}
              </span>
            )}
            {title && (
              <h2 id="metrics-heading" className="text-3xl font-bold text-white md:text-4xl lg:text-5xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-4 mx-auto max-w-2xl text-lg text-white/60">
                {description}
              </p>
            )}
          </div>
        )}
        
        <div
          ref={wrapRef}
          className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-6"
        >
          {items.map((m) => (
            <MetricCell key={m.id} item={m} locale={locale} run={run} />
          ))}
        </div>
      </div>
    </section>
  );
}

function MetricCell({
  item,
  locale,
  run,
}: {
  item: any;
  locale: string;
  run: boolean;
}) {
  const n = useCountUp(item.value, run, 2000);
  const prefix = loc(item, locale, 'prefix');
  const suffix = loc(item, locale, 'suffix');
  
  // Format the number if needed
  let displayValue = n.toString();
  if (item.decimals > 0 && n === item.value) {
     displayValue = item.value.toFixed(item.decimals);
  }
  if (item.useGrouping) {
      displayValue = Number(displayValue).toLocaleString('en-US').replace(/,/g, ' ');
  }

  return (
    <div className="text-center">
      <p
        className="text-4xl font-bold tabular-nums text-white md:text-5xl lg:text-6xl"
        aria-live="polite"
      >
        {prefix}
        {displayValue}
        {suffix}
      </p>
      <p className="mt-3 text-sm font-medium tracking-wide text-white/70 uppercase md:text-base">
        {loc(item, locale, 'label')}
      </p>
    </div>
  );
}
