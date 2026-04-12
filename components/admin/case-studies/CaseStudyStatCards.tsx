/**
 * @file CaseStudyStatCards.tsx
 * @description Clickable stat tiles for case study admin list filtering.
 *
 * WHY: Mirrors testimonial stat UX for fast queue triage.
 * HOW: Controlled `active` prop drives parent querystring rebuild.
 * ALTERNATIVES: Chart.js sparkline (rejected: unnecessary complexity).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

export type CaseStudyStatFilter =
  | "all"
  | "draft"
  | "published"
  | "archived"
  | "featured";

type Stats = {
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
};

type Props = {
  stats: Stats;
  active: CaseStudyStatFilter;
  onChange: (f: CaseStudyStatFilter) => void;
};

export function CaseStudyStatCards({ stats, active, onChange }: Props) {
  const cards: { id: CaseStudyStatFilter; label: string; value: number }[] = [
    { id: "all", label: "Ümumi", value: stats.total },
    { id: "draft", label: "Draft", value: stats.draft },
    { id: "published", label: "Yayımda", value: stats.published },
    { id: "archived", label: "Arxiv", value: stats.archived },
    { id: "featured", label: "Featured", value: stats.featured },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          className={`rounded-xl border p-4 text-left transition-colors ${
            active === c.id
              ? "border-primary bg-primary/10"
              : "border-gray-200 bg-white hover:border-primary/40 dark:border-gray-700 dark:bg-gray-800"
          }`}
        >
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">
            {c.label}
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums">{c.value}</div>
        </button>
      ))}
    </div>
  );
}
