/**
 * @file CaseStudyGrid.tsx
 * @description Responsive grid wrapper with staggered motion for case study cards.
 *
 * WHY: Centralizes layout breakpoints for marketing pages.
 * HOW: `framer-motion` map with `delay: index * 0.08` when motion is allowed.
 * ALTERNATIVES: CSS-only stagger (rejected: Framer already in stack).
 *
 * @dependencies framer-motion
 * @sideEffects none
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";

import { CaseStudyCard } from "@/components/public/case-studies/CaseStudyCard";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Props = {
  locale: string;
  items: PublicCaseStudyCard[];
  ctaLabel: string;
};

export function CaseStudyGrid({ locale, items, ctaLabel }: Props) {
  const reduce = useReducedMotion();

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {items.map((card, i) => (
        <motion.div
          key={card.id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={
            reduce ? undefined : { delay: i * 0.08, duration: 0.35 }
          }
        >
          <CaseStudyCard locale={locale} card={card} ctaLabel={ctaLabel} />
        </motion.div>
      ))}
    </div>
  );
}
