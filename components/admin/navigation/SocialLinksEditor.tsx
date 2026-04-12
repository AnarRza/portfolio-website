/**
 * @file SocialLinksEditor.tsx
 * @description Sortable social rows: platform name, emoji icon, URL.
 *
 * WHY: Footer admin section isolated.
 * HOW: `SortableList` + `IconPicker`.
 * ALTERNATIVES: Fixed platform enum (rejected: IconPicker already free-form).
 *
 * @dependencies SortableList, IconPicker
 * @sideEffects none
 */

"use client";

import IconPicker from "@/components/admin/shared/IconPicker";
import SortableList from "@/components/admin/shared/SortableList";
import { defaultSocialLink, newId } from "@/lib/admin/nav-footer-form";

export type SocialDraft = {
  id: string;
  platform: string;
  icon: string;
  url: string;
};

type Props = {
  items: SocialDraft[];
  onChange: (next: SocialDraft[]) => void;
};

export default function SocialLinksEditor({ items, onChange }: Props) {
  return (
    <SortableList<SocialDraft>
      items={items}
      onChange={onChange}
      keyExtractor={(i) => i.id}
      createItem={() => ({ ...defaultSocialLink(), id: newId("soc") })}
      addLabel="Sosial link əlavə et"
      renderItem={(item, index) => (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={item.platform}
            onChange={(e) => {
              const cp = [...items];
              cp[index] = { ...item, platform: e.target.value };
              onChange(cp);
            }}
            placeholder="Platform"
            className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
          <IconPicker
            value={item.icon}
            onChange={(icon) => {
              const cp = [...items];
              cp[index] = { ...item, icon };
              onChange(cp);
            }}
          />
          <input
            type="text"
            value={item.url}
            onChange={(e) => {
              const cp = [...items];
              cp[index] = { ...item, url: e.target.value };
              onChange(cp);
            }}
            placeholder="https://"
            className="min-w-0 flex-[2] rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
      )}
    />
  );
}
