/**
 * @file RelatedCaseStudies.tsx
 * @description Sidebar block linking to related published case studies.
 *
 * WHY: Keeps readers in the case study funnel without bespoke SQL in the page file.
 * HOW: Maps `PublicCaseStudyCard` to compact links.
 * ALTERNATIVES: “Random” related (rejected: industry match is more coherent).
 *
 * @dependencies next/link
 * @sideEffects none
 */

import Link from "next/link";

import type { PublicCaseStudyCard } from "@/lib/services/case-study.service";

type Props = {
  locale: string;
  title: string;
  items: PublicCaseStudyCard[];
};

export function RelatedCaseStudies({ locale, title, items }: Props) {
  if (!items.length) return null;
  return (
    <div className="rounded-2xl border border-border bg-elevated/40 p-4">
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted">
        {title}
      </h3>
      <ul className="mt-3 space-y-2">
        {items.map((c) => (
          <li key={c.id}>
            <Link
              href={`/${locale}/case-studies/${c.slug}`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
