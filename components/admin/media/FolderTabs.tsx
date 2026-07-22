/**
 * @file FolderTabs.tsx
 * @description Vertical folder navigation with counts (Hamısı + each `MediaFolder`).
 *
 * WHY: Primary navigation for the library matches mental model of Supabase prefixes.
 * HOW: Controlled `active` + `onChange`; badges from `stats.folderCounts`.
 * ALTERNATIVES: Dropdown-only folder picker (rejected: spec wants vertical tabs).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

import { cn } from "@/lib/cn";
import type { MediaFolderDto, MediaStatsPayload } from "@/lib/types/media";

const ROWS: { id: MediaFolderDto | "ALL"; label: string }[] = [
  { id: "ALL", label: "Hamısı" },
  { id: "BLOG", label: "Blog" },
  { id: "TESTIMONIALS", label: "Rəylər" },
  { id: "CASE_STUDIES", label: "Case Studies" },
  { id: "ABOUT", label: "Haqqımda" },
  { id: "TRUSTED_COMPANIES", label: "Etibar edən şirkətlər" },
  { id: "GENERAL", label: "Ümumi" },
];

export function FolderTabs({
  active,
  onChange,
  stats,
}: {
  active: MediaFolderDto | "ALL";
  onChange: (f: MediaFolderDto | "ALL") => void;
  stats: MediaStatsPayload;
}) {
  return (
    <nav className="flex flex-col gap-1">
      {ROWS.map((row) => {
        const count =
          row.id === "ALL"
            ? stats.totalCount
            : stats.folderCounts[row.id];
        const isActive = active === row.id;
        return (
          <button
            key={row.id}
            type="button"
            onClick={() => onChange(row.id)}
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors",
              isActive
                ? "bg-primary/10 text-primary underline decoration-2 underline-offset-4"
                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800",
            )}
          >
            <span>{row.label}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                isActive
                  ? "bg-primary text-white"
                  : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
