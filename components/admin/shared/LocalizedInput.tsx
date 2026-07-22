

"use client";

import { useState } from "react";

type Localized = { az: string; en: string; ru: string };
type Locale = keyof Localized;
const LOCALES: Locale[] = ["az", "en", "ru"];

type Props = {
  label: string;
  value: Localized;
  onChange: (v: Localized) => void;
  placeholder?: string;
  /** Multi-line textarea instead of single-line input (e.g. testimonial body). */
  multiline?: boolean;
  rows?: number;
  /** Show a red dot on tabs whose value is still empty (e.g. missing translation). */
  showEmptyIndicator?: boolean;
};

export default function LocalizedInput({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 5,
  showEmptyIndicator = false,
}: Props) {
  const [tab, setTab] = useState<Locale>("az");

  const fieldClass =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-primary dark:border-gray-600 dark:bg-gray-700 dark:text-white";

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </label>
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {LOCALES.map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => setTab(loc)}
            className={`relative px-3 py-1 text-xs font-semibold uppercase transition-colors ${
              tab === loc
                ? "border-b-2 border-primary text-primary"
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            {loc}
            {showEmptyIndicator && !value[loc]?.trim() ? (
              <span
                className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-red-500"
                aria-hidden
                title="Tərcümə yoxdur"
              />
            ) : null}
          </button>
        ))}
      </div>
      {multiline ? (
        <textarea
          value={value[tab] ?? ""}
          onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          placeholder={placeholder}
          rows={rows}
          className={fieldClass}
        />
      ) : (
        <input
          type="text"
          value={value[tab] ?? ""}
          onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          placeholder={placeholder}
          className={fieldClass}
        />
      )}
    </div>
  );
}
