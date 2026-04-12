/**
 * @file CaseStudyFilters.tsx
 * @description Sticky filter bar for public case study index (services + industry + chips).
 *
 * WHY: Mirrors marketing UX spec: multi-select services and industry filter.
 * HOW: Controlled props from parent; “clear” resets selections.
 * ALTERNATIVES: URL-only filters (rejected: hybrid with load-more client state is simpler).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

type Props = {
  services: string[];
  industries: string[];
  selectedServices: string[];
  industry: string;
  onToggleService: (s: string) => void;
  onIndustry: (v: string) => void;
  onClear: () => void;
  labels: {
    clear: string;
    industry: string;
  };
};

export function CaseStudyFilters({
  services,
  industries,
  selectedServices,
  industry,
  onToggleService,
  onIndustry,
  onClear,
  labels,
}: Props) {
  return (
    <div className="sticky top-16 z-30 mb-8 rounded-2xl border border-border bg-background/90 p-4 shadow-sm backdrop-blur-md dark:bg-zinc-950/85">
      <div className="flex flex-wrap items-center gap-2">
        {services.map((s) => {
          const on = selectedServices.includes(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => onToggleService(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                on
                  ? "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)]"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-xs font-semibold uppercase text-muted">
          {labels.industry}
        </label>
        <select
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          value={industry}
          onChange={(e) => onIndustry(e.target.value)}
        >
          <option value="">—</option>
          {industries.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
        {(selectedServices.length > 0 || industry) && (
          <button
            type="button"
            className="text-sm font-semibold text-primary underline-offset-2 hover:underline"
            onClick={onClear}
          >
            {labels.clear}
          </button>
        )}
      </div>
    </div>
  );
}
