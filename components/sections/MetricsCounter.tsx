// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 KPI band — `items` from SiteConfig `metrics.counters` (server-resolved).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

import {
  DEFAULT_METRICS_HOME,
  type MetricItem,
} from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? l.en ?? l.ru ?? "";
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

export default function MetricsCounter({ items }: { items: MetricItem[] }) {
  const locale = useLocale();
  const list = items.length > 0 ? items : DEFAULT_METRICS_HOME.items;
  const wrapRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef(false);
  const [run, setRun] = useState(false);

  useLayoutEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.log("[MetricsCounter] rendering", list.length, "cells");
    }
  }, [list.length]);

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
  }, [list.length]);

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
  }, [list.length]);

  return (
    <section
      className="section-padding-x section-padding-y metrics-dark-section relative overflow-hidden"
      aria-labelledby="metrics-heading"
    >
      <div className="relative z-[1] mx-auto max-w-6xl">
        <h2 id="metrics-heading" className="sr-only">
          {locale === "en" ? "Key metrics" : locale === "ru" ? "Ключевые метрики" : "Əsas göstəricilər"}
        </h2>
        <div
          ref={wrapRef}
          className="grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-6"
        >
          {list.map((m) => (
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
  item: MetricItem;
  locale: string;
  run: boolean;
}) {
  const n = useCountUp(item.numeric, run, 2000);
  const prefix = item.prefix ?? "";
  const suffix = item.suffix ?? "";
  return (
    <div className="text-center md:text-left">
      <p
        className="text-3xl font-bold tabular-nums text-white md:text-4xl lg:text-5xl"
        aria-live="polite"
      >
        {prefix}
        {n}
        {suffix}
      </p>
      <p className="mt-2 text-sm text-white/60 md:text-base">
        {loc(item.label as L, locale)}
      </p>
    </div>
  );
}
