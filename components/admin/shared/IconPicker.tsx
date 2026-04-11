

"use client";

import { useState } from "react";

const COMMON_EMOJIS = [
  "🎯", "📊", "💰", "🚀", "📈", "🔍", "📱", "✉️",
  "🔥", "⚡", "🤝", "💬", "🧠", "🎨", "📐", "🔬",
  "👥", "🏆", "🔗", "📢", "🟠", "💡", "✅", "⭐",
];

type Props = {
  label?: string;
  value: string;
  onChange: (v: string) => void;
};

export default function IconPicker({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      {label ? (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
      ) : null}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 text-xl transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
        >
          {value || "?"}
        </button>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Emoji"
          className="w-20 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
      </div>
      {open ? (
        <div className="mt-2 grid grid-cols-8 gap-1 rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-700">
          {COMMON_EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => {
                onChange(e);
                setOpen(false);
              }}
              className="rounded p-1 text-lg hover:bg-gray-100 dark:hover:bg-gray-600"
            >
              {e}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
