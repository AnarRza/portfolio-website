/**
 * @file FooterColumnEditor.tsx
 * @description One footer column: localized title + sortable links list.
 *
 * WHY: Reused up to four times from `FooterEditor`.
 * HOW: Controlled `FooterColumnInput`.
 * ALTERNATIVES: Inline-only in parent (rejected: readability).
 *
 * @dependencies SortableList, LocalizedInput
 * @sideEffects none
 */

"use client";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import SortableList from "@/components/admin/shared/SortableList";
import { defaultFooterLink, newId, type L3 } from "@/lib/admin/nav-footer-form";
import type { FooterColumnInput, FooterLinkInput } from "@/lib/validations/nav-footer.schema";

function titleL3(c: FooterColumnInput): L3 {
  return { az: c.titleAz, en: c.titleEn ?? "", ru: c.titleRu ?? "" };
}

function linkL3(l: FooterLinkInput): L3 {
  return { az: l.labelAz, en: l.labelEn ?? "", ru: l.labelRu ?? "" };
}

type Props = {
  column: FooterColumnInput;
  onChange: (next: FooterColumnInput) => void;
};

export default function FooterColumnEditor({ column, onChange }: Props) {
  const t = titleL3(column);
  return (
    <div className="space-y-3 rounded-lg border border-gray-200 p-3 dark:border-gray-600">
      <LocalizedInput
        label="Sütun başlığı"
        value={t}
        onChange={(v) =>
          onChange({
            ...column,
            titleAz: v.az,
            titleEn: v.en || undefined,
            titleRu: v.ru || undefined,
          })
        }
      />
      <SortableList<FooterLinkInput>
        items={column.links}
        onChange={(links) => onChange({ ...column, links })}
        keyExtractor={(item) => item.id}
        createItem={() => ({ ...defaultFooterLink(), id: newId("fl") })}
        addLabel="Link əlavə et"
        renderItem={(item, index) => (
          <div className="space-y-2">
            <LocalizedInput
              label="Link etiketi"
              value={linkL3(item)}
              onChange={(v) => {
                const cp = [...column.links];
                cp[index] = {
                  ...item,
                  labelAz: v.az,
                  labelEn: v.en || undefined,
                  labelRu: v.ru || undefined,
                };
                onChange({ ...column, links: cp });
              }}
            />
            <input
              type="text"
              value={item.url}
              onChange={(e) => {
                const cp = [...column.links];
                cp[index] = { ...item, url: e.target.value };
                onChange({ ...column, links: cp });
              }}
              className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="URL"
            />
            <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
              <input
                type="checkbox"
                checked={item.newTab}
                onChange={(e) => {
                  const cp = [...column.links];
                  cp[index] = { ...item, newTab: e.target.checked };
                  onChange({ ...column, links: cp });
                }}
              />
              Yeni tab
            </label>
          </div>
        )}
      />
    </div>
  );
}
