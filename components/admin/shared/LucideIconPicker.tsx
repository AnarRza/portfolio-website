/**
 * @file LucideIconPicker.tsx
 * @description Grid picker over the shared Lucide icon allowlist (`lib/icons/service-icons.ts`).
 *
 * WHY: Emoji-based `IconPicker.tsx` is being retired — SVG icons render consistently
 * across platforms and match the design-token accent color, emoji do not.
 * HOW: Stores the allowlist KEY (e.g. "LuSearch"), not the icon itself; renders the
 * live SVG in the trigger button and in the grid so admins pick visually.
 *
 * @dependencies react, @/lib/icons/service-icons
 * @sideEffects none
 */

"use client";

import { useState } from "react";

import { serviceIcons, FallbackIcon, type ServiceIconKey } from "@/lib/icons/service-icons";

type Props = {
  label?: string;
  value: string;
  onChange: (v: ServiceIconKey) => void;
};

export default function LucideIconPicker({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const iconKeys = Object.keys(serviceIcons) as ServiceIconKey[];
  const CurrentIcon =
    value && value in serviceIcons ? serviceIcons[value as ServiceIconKey] : FallbackIcon;

  return (
    <div>
      {label ? (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <CurrentIcon className="size-5 text-[var(--color-accent)]" strokeWidth={1.75} />
      </button>
      {open ? (
        <div className="mt-2 grid max-h-56 grid-cols-8 gap-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-600 dark:bg-gray-700">
          {iconKeys.map((key) => {
            const Icon = serviceIcons[key];
            const active = key === value;
            return (
              <button
                key={key}
                type="button"
                title={key}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className={`flex size-9 items-center justify-center rounded p-1 hover:bg-gray-100 dark:hover:bg-gray-600 ${
                  active ? "bg-[var(--color-accent)]/15 ring-1 ring-[var(--color-accent)]" : ""
                }`}
              >
                <Icon className="size-[18px]" strokeWidth={1.75} />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
