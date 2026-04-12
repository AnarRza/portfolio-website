/**
 * @file ServicesInput.tsx
 * @description Tag-like multi-value input for `CaseStudy.services` string array.
 *
 * WHY: Matches public filter chips and keeps values as plain strings (no join table).
 * HOW: Controlled array + text input on Enter/comma; removable pills.
 * ALTERNATIVES: Multi-select from fixed taxonomy (rejected: free-form services requested).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

import { useCallback, useState } from "react";

type Props = {
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
};

export function ServicesInput({ value, onChange, disabled }: Props) {
  const [q, setQ] = useState("");

  const add = useCallback(
    (raw: string) => {
      const t = raw.trim();
      if (!t) return;
      if (value.includes(t)) {
        setQ("");
        return;
      }
      onChange([...value, t]);
      setQ("");
    },
    [onChange, value],
  );

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
        İstifadə olunan xidmətlər
      </label>
      <div className="flex flex-wrap gap-2 rounded-lg border border-gray-300 bg-white p-2 dark:border-gray-600 dark:bg-gray-800">
        {value.map((s) => (
          <button
            key={s}
            type="button"
            disabled={disabled}
            onClick={() => onChange(value.filter((x) => x !== s))}
            className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
          >
            {s} ×
          </button>
        ))}
        <input
          className="min-w-[8rem] flex-1 border-0 bg-transparent px-2 py-1 text-sm outline-none"
          value={q}
          disabled={disabled}
          placeholder="SEO, Design…"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(q);
            }
          }}
        />
      </div>
    </div>
  );
}
