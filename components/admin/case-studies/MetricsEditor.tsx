/**
 * @file MetricsEditor.tsx
 * @description Localized metric rows with SortableList ordering and live card preview.
 *
 * WHY: Metrics are relational rows; drag order maps to `sortOrder`.
 * HOW: `SortableList` for reorder; each row uses compact localized fields.
 * ALTERNATIVES: Single JSON column (rejected: task specifies relational metrics).
 *
 * @dependencies @/components/admin/shared/SortableList, @/components/admin/shared/LocalizedInput
 * @sideEffects none
 */

"use client";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import SortableList from "@/components/admin/shared/SortableList";

export type MetricRow = {
  labelAz: string;
  labelEn: string;
  labelRu: string;
  value: string;
  suffix: string;
};

type Props = {
  value: MetricRow[];
  onChange: (v: MetricRow[]) => void;
  disabled?: boolean;
};

const emptyMetric = (): MetricRow => ({
  labelAz: "",
  labelEn: "",
  labelRu: "",
  value: "",
  suffix: "",
});

export function MetricsEditor({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-4">
      <SortableList<MetricRow>
        items={value}
        onChange={onChange}
        keyExtractor={(_, i) => `m-${i}`}
        createItem={emptyMetric}
        addLabel="Metrika sətri"
        renderItem={(row, i) => (
          <div className="grid gap-3 md:grid-cols-2">
            <LocalizedInput
              label="Label"
              value={{ az: row.labelAz, en: row.labelEn, ru: row.labelRu }}
              onChange={(v) =>
                onChange(
                  value.map((r, j) =>
                    j === i
                      ? { ...r, labelAz: v.az, labelEn: v.en, labelRu: v.ru }
                      : r,
                  ),
                )
              }
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Dəyər
                </label>
                <input
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
                  value={row.value}
                  disabled={disabled}
                  onChange={(e) =>
                    onChange(
                      value.map((r, j) =>
                        j === i ? { ...r, value: e.target.value } : r,
                      ),
                    )
                  }
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Suffix (% və s.)
                </label>
                <input
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
                  value={row.suffix}
                  disabled={disabled}
                  onChange={(e) =>
                    onChange(
                      value.map((r, j) =>
                        j === i ? { ...r, suffix: e.target.value } : r,
                      ),
                    )
                  }
                />
              </div>
            </div>
            <div className="md:col-span-2 rounded-lg border border-dashed border-border bg-muted/20 p-3 text-sm">
              <div className="text-xs font-semibold text-muted">Önizləmə</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold tabular-nums text-primary">
                  {row.value || "—"}
                </span>
                <span className="text-lg text-accent">{row.suffix}</span>
              </div>
              <div className="text-muted">{row.labelAz || "—"}</div>
            </div>
          </div>
        )}
      />
    </div>
  );
}
