/**
 * @file RoleSelector.tsx
 * @description Radio cards for picking an `AdminRole` on invite.
 */

"use client";

import type { AdminRole } from "@prisma/client";

const OPTIONS: { role: AdminRole; title: string; hint: string }[] = [
  {
    role: "SUPER_ADMIN",
    title: "SUPER_ADMIN",
    hint: "Tam idarə + komanda + sistem",
  },
  { role: "ADMIN", title: "ADMIN", hint: "Tam məzmun, komanda yox" },
  { role: "EDITOR", title: "EDITOR", hint: "Blog, case, media + testimonial təsdiq" },
  { role: "VIEWER", title: "VIEWER", hint: "Yalnız oxu" },
];

export function RoleSelector({
  value,
  onChange,
}: {
  value: AdminRole;
  onChange: (r: AdminRole) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {OPTIONS.map((o) => (
        <label
          key={o.role}
          className={`cursor-pointer rounded-xl border p-3 text-left text-sm transition ${
            value === o.role
              ? "border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/40"
              : "border-gray-200 hover:border-gray-300 dark:border-gray-600"
          }`}
        >
          <input
            type="radio"
            className="sr-only"
            name="role"
            checked={value === o.role}
            onChange={() => onChange(o.role)}
          />
          <div className="font-semibold text-gray-900 dark:text-white">{o.title}</div>
          <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">{o.hint}</div>
        </label>
      ))}
    </div>
  );
}
