/**
 * @file AnnouncementEditor.tsx
 * @description Admin controls for the optional top announcement strip.
 *
 * WHY: Isolated section keeps `NavbarEditor` readable.
 * HOW: Controlled props mirror Prisma `NavbarConfig` announcement fields.
 * ALTERNATIVES: Inline in parent (rejected: file size).
 *
 * @dependencies React, @/components/admin/shared/LocalizedInput
 * @sideEffects none
 */

"use client";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import type { L3 } from "@/lib/admin/nav-footer-form";

type Props = {
  active: boolean;
  onActive: (v: boolean) => void;
  text: L3;
  onText: (v: L3) => void;
  url: string;
  onUrl: (v: string) => void;
  color: string | null;
  onColor: (v: string | null) => void;
  closable: boolean;
  onClosable: (v: boolean) => void;
};

export default function AnnouncementEditor({
  active,
  onActive,
  text,
  onText,
  url,
  onUrl,
  color,
  onColor,
  closable,
  onClosable,
}: Props) {
  return (
    <section className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Elan zolağı</h2>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => onActive(e.target.checked)}
            className="rounded border-gray-300"
          />
          Aktiv et
        </label>
      </div>
      {active ? (
        <div className="space-y-4">
          <LocalizedInput label="Mətn" value={text} onChange={onText} />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              URL (opsional)
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => onUrl(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="https:// və ya /path"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Rəng
            </label>
            <input
              type="color"
              value={color && /^#/.test(color) ? color : "#7c3aed"}
              onChange={(e) => onColor(e.target.value)}
              className="h-9 w-14 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
            />
            <button
              type="button"
              className="text-xs text-gray-500 underline"
              onClick={() => onColor(null)}
            >
              Default (accent)
            </button>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={closable}
              onChange={(e) => onClosable(e.target.checked)}
              className="rounded border-gray-300"
            />
            Bağlama düyməsi göstər
          </label>
        </div>
      ) : null}
    </section>
  );
}
