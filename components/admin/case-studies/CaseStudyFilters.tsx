/**
 * @file CaseStudyFilters.tsx
 * @description Secondary filters (service/industry) for case study admin table.
 *
 * WHY: Keeps URL/query construction out of the table component.
 * HOW: Controlled fields call `onApply` with partial patch objects.
 * ALTERNATIVES: Full-text search (rejected: not in task scope).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

type Props = {
  service: string;
  industry: string;
  onServiceChange: (v: string) => void;
  onIndustryChange: (v: string) => void;
};

export function CaseStudyFilters({
  service,
  industry,
  onServiceChange,
  onIndustryChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
        placeholder="Xidmət (SEO…)"
        value={service}
        onChange={(e) => onServiceChange(e.target.value)}
      />
      <input
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
        placeholder="Sənaye"
        value={industry}
        onChange={(e) => onIndustryChange(e.target.value)}
      />
    </div>
  );
}
