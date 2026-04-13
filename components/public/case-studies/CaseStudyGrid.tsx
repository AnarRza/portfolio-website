/**
 * @file CaseStudyGrid.tsx
 * @description Masonry-style columns with staggered motion for case study cards.
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";

import { CaseStudyCard } from "@/components/public/case-studies/CaseStudyCard";
import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Props = {
  locale: string;
  items: PublicCaseStudyCard[];
  ctaLabel: string;
  /** Only items at this index and above animate in (for load-more). Use 0 for full list enter. */
  staggerFrom?: number;
};

export function CaseStudyGrid({ locale, items, ctaLabel, staggerFrom = 0 }: Props) {
  const reduce = useReducedMotion();

  return (
    <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
      {items.map((card, i) => {
        const shouldEnter = !reduce && (staggerFrom === 0 || i >= staggerFrom);
        const delay = staggerFrom === 0 ? i * 0.08 : Math.max(0, i - staggerFrom) * 0.08;
        return (
          <motion.div
            key={card.id}
            className="mb-6 break-inside-avoid"
            initial={shouldEnter ? { opacity: 0, y: 14 } : false}
            animate={shouldEnter ? { opacity: 1, y: 0 } : undefined}
            transition={shouldEnter ? { delay, duration: 0.38, ease: [0.22, 1, 0.36, 1] } : undefined}
          >
            <CaseStudyCard locale={locale} card={card} ctaLabel={ctaLabel} />
          </motion.div>
        );
      })}
    </div>
  );
}
