/**
 * @file CaseStudyNav.tsx
 * @description Prev/next navigation between published case studies by timeline order.
 *
 * WHY: Encourages sequential reading without duplicating Prisma queries in JSX.
 * HOW: Renders optional links when `older` / `newer` slugs exist.
 * ALTERNATIVES: Infinite “read next” carousel (rejected: spec asked for prev/next).
 *
 * @dependencies next/link
 * @sideEffects none
 */

import Link from "next/link";

type NavItem = { slug: string; title: string };

type Props = {
  locale: string;
  older: NavItem | null;
  newer: NavItem | null;
  prevLabel: string;
  nextLabel: string;
};

export function CaseStudyNav({
  locale,
  older,
  newer,
  prevLabel,
  nextLabel,
}: Props) {
  return (
    <nav
      className="mt-12 flex flex-col justify-between gap-4 border-t border-border pt-8 sm:flex-row"
      aria-label="Case study pagination"
    >
      <div className="min-w-0 flex-1">
        {older ? (
          <Link
            href={`/${locale}/case-studies/${older.slug}`}
            className="block rounded-xl border border-border p-4 hover:border-primary"
          >
            <div className="text-xs font-semibold text-muted">{prevLabel}</div>
            <div className="mt-1 line-clamp-2 font-semibold">{older.title}</div>
          </Link>
        ) : (
          <span className="text-sm text-muted">{prevLabel}: —</span>
        )}
      </div>
      <div className="min-w-0 flex-1 text-right">
        {newer ? (
          <Link
            href={`/${locale}/case-studies/${newer.slug}`}
            className="block rounded-xl border border-border p-4 hover:border-primary"
          >
            <div className="text-xs font-semibold text-muted">{nextLabel}</div>
            <div className="mt-1 line-clamp-2 font-semibold">{newer.title}</div>
          </Link>
        ) : (
          <span className="text-sm text-muted">{nextLabel}: —</span>
        )}
      </div>
    </nav>
  );
}
