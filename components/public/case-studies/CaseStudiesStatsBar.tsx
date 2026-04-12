/**
 * @file CaseStudiesStatsBar.tsx
 * @description Horizontal stats strip with scroll-triggered count-up for case studies index.
 */

"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  projectDisplay: string;
  industryCount: number;
  serviceCount: number;
  avgResultLabel: string;
  regionAriaLabel: string;
  labels: {
    projects: string;
    industries: string;
    services: string;
    avg: string;
  };
};

function useAnimatedInt(target: number, enabled: boolean, reduceMotion: boolean) {
  const [value, setValue] = useState(reduceMotion ? target : 0);

  useEffect(() => {
    if (reduceMotion) {
      setValue(target);
      return;
    }
    if (!enabled) {
      setValue(0);
      return;
    }
    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setValue(Math.round(eased * target));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled, reduceMotion, target]);

  return value;
}

export function CaseStudiesStatsBar({
  projectDisplay,
  industryCount,
  serviceCount,
  avgResultLabel,
  regionAriaLabel,
  labels,
}: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });

  const iVal = useAnimatedInt(industryCount, inView, !!reduce);
  const sVal = useAnimatedInt(serviceCount, inView, !!reduce);

  const cells = useMemo(
    () => [
      { key: "p", label: labels.projects, value: projectDisplay },
      { key: "i", label: labels.industries, value: String(iVal) },
      { key: "s", label: labels.services, value: String(sVal) },
      { key: "a", label: labels.avg, value: avgResultLabel },
    ],
    [avgResultLabel, iVal, labels, projectDisplay, sVal],
  );

  return (
    <motion.div
      ref={ref}
      className="mb-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-4 py-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none md:px-8"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={reduce ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      role="region"
      aria-label={regionAriaLabel}
    >
      <div className="grid grid-cols-2 gap-y-6 md:grid-cols-4 md:gap-y-0">
        {cells.map((c, idx) => (
          <div
            key={c.key}
            className={`relative flex flex-col items-center text-center md:items-stretch md:text-left ${
              idx > 0 ? "md:border-l md:border-[var(--color-border)] md:pl-6 dark:md:border-white/10" : ""
            }`}
          >
            <span
              className="text-[clamp(0.65rem,1.1vw,0.7rem)] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]"
              style={{ fontSize: "clamp(0.65rem, 1.1vw, 0.7rem)" }}
            >
              {c.label}
            </span>
            <span
              className="mt-1 font-heading font-bold tabular-nums text-[var(--color-text)]"
              style={{ fontSize: "clamp(1.35rem,2.5vw,1.85rem)" }}
            >
              {c.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
