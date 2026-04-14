"use client";

import type { ReactNode } from "react";

export function LocaleBreakdown({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Locale</h2>
      {children}
    </div>
  );
}
