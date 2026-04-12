/**
 * @file NavLinkEditor.tsx
 * @description Single navigation link row: localized labels, URL, toggles, optional icon, optional dropdown children.
 *
 * WHY: Card UI used inside `SortableList` on navbar admin page.
 * HOW: Controlled `NavLinkInput`; `depth` 1 hides “add dropdown” to enforce max depth.
 * ALTERNATIVES: Modal editor (rejected: slower iteration for many links).
 *
 * @dependencies React, LocalizedInput, IconPicker, DropdownEditor
 * @sideEffects none
 */

"use client";

import { useState } from "react";

import IconPicker from "@/components/admin/shared/IconPicker";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import type { L3 } from "@/lib/admin/nav-footer-form";
import type { NavLinkInput } from "@/lib/validations/nav-footer.schema";

import DropdownEditor from "./DropdownEditor";

function toL3(link: NavLinkInput): L3 {
  return {
    az: link.labelAz,
    en: link.labelEn ?? "",
    ru: link.labelRu ?? "",
  };
}

function fromL3(l: L3, rest: NavLinkInput): NavLinkInput {
  return {
    ...rest,
    labelAz: l.az,
    labelEn: l.en || undefined,
    labelRu: l.ru || undefined,
  };
}

type Props = {
  link: NavLinkInput;
  onChange: (next: NavLinkInput) => void;
  depth?: 0 | 1;
};

export default function NavLinkEditor({ link, onChange, depth = 0 }: Props) {
  const [open, setOpen] = useState(false);
  const lab = toL3(link);
  const dropdownEnabled = link.children !== undefined;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-xs text-gray-400">≡</span>
          <span className="truncate text-sm font-medium text-gray-900 dark:text-white">
            {link.labelAz || link.url || "Yeni link"}
          </span>
          {link.hidden ? (
            <span className="rounded bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
              gizli
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className="text-xs text-primary underline"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Gizlət" : "Redaktə"}
        </button>
      </div>
      {open ? (
        <div className="space-y-3 border-t border-gray-200 pt-3 dark:border-gray-600">
          <LocalizedInput
            label="Menyu adı"
            value={lab}
            onChange={(v) => onChange(fromL3(v, link))}
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              URL
            </label>
            <input
              type="text"
              value={link.url}
              onChange={(e) => onChange({ ...link, url: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="/about və ya https://"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={link.newTab}
              onChange={(e) => onChange({ ...link, newTab: e.target.checked })}
            />
            Yeni tabda aç
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={link.hidden}
              onChange={(e) => onChange({ ...link, hidden: e.target.checked })}
            />
            Gizlət
          </label>
          <IconPicker
            label="İkon (opsional)"
            value={link.icon ?? ""}
            onChange={(icon) => onChange({ ...link, icon: icon || undefined })}
          />
          {depth === 0 ? (
            <>
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                <input
                  type="checkbox"
                  checked={dropdownEnabled}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onChange({ ...link, children: [] });
                    } else {
                      onChange({ ...link, children: undefined });
                    }
                  }}
                />
                Dropdown alt keçidlər
              </label>
              {dropdownEnabled ? (
                <DropdownEditor
                  childrenLinks={link.children ?? []}
                  onChange={(ch) => onChange({ ...link, children: ch })}
                />
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
