/**
 * @file CtaEditor.tsx
 * @description CTA block: visibility, localized label, URL, style chips.
 *
 * WHY: Split from `NavbarEditor` for clarity.
 * HOW: Fully controlled; styles map to `NavbarConfig.ctaStyle`.
 * ALTERNATIVES: Shadcn radio-group (rejected: not used elsewhere in admin).
 *
 * @dependencies React, @/components/admin/shared/LocalizedInput
 * @sideEffects none
 */

"use client";

import { cn } from "@/lib/cn";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import type { L3 } from "@/lib/admin/nav-footer-form";

type Props = {
  visible: boolean;
  onVisible: (v: boolean) => void;
  label: L3;
  onLabel: (v: L3) => void;
  url: string;
  onUrl: (v: string) => void;
  style: "primary" | "secondary" | "ghost";
  onStyle: (v: "primary" | "secondary" | "ghost") => void;
};

const STYLES: Array<{ key: "primary" | "secondary" | "ghost"; title: string }> = [
  { key: "primary", title: "Primary" },
  { key: "secondary", title: "Secondary" },
  { key: "ghost", title: "Ghost" },
];

export default function CtaEditor({
  visible,
  onVisible,
  label,
  onLabel,
  url,
  onUrl,
  style,
  onStyle,
}: Props) {
  return (
    <section className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">CTA düyməsi</h2>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => onVisible(e.target.checked)}
            className="rounded border-gray-300"
          />
          Göstər
        </label>
      </div>
      {visible ? (
        <div className="space-y-4">
          <LocalizedInput label="Etiket" value={label} onChange={onLabel} />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => onUrl(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-200">Stil</p>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onStyle(s.key)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-xs font-semibold uppercase",
                    style === s.key
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-gray-300 text-gray-600 dark:border-gray-600 dark:text-gray-300",
                  )}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
