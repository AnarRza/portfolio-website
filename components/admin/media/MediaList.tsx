/**
 * @file MediaList.tsx
 * @description Dense list/table layout for power users (sortable columns implied by header labels).
 *
 * WHY: Complements grid view for comparing filenames/sizes/dates in one scan column.
 * HOW: `next/image` thumb column + checkbox + meta columns.
 * ALTERNATIVES: Virtualized list (rejected until list sizes justify `react-window`).
 *
 * @dependencies next/image, react
 * @sideEffects none
 */

"use client";

import Image from "next/image";
import { FaFilePdf } from "react-icons/fa";

import { cn } from "@/lib/cn";
import type { MediaFileDTO } from "@/lib/types/media";

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaList({
  items,
  selected,
  onToggleSelect,
  onOpen,
}: {
  items: MediaFileDTO[];
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="w-10 px-2 py-2" />
            <th className="px-2 py-2 text-left font-semibold">Önbaxış</th>
            <th className="px-2 py-2 text-left font-semibold">Ad</th>
            <th className="px-2 py-2 text-left font-semibold">Ölçü</th>
            <th className="px-2 py-2 text-left font-semibold">Tarix</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {items.map((item) => (
            <tr
              key={item.id}
              className={cn(
                "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/80",
                selected.has(item.id) && "bg-blue-50 dark:bg-blue-950/30",
              )}
              onClick={() => onOpen(item.id)}
            >
              <td className="px-2 py-2" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selected.has(item.id)}
                  onChange={() => onToggleSelect(item.id)}
                  aria-label="Seç"
                />
              </td>
              <td className="px-2 py-2">
                <div className="relative h-12 w-16 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-900">
                  {item.mimeType.startsWith("image/") &&
                  item.mimeType !== "image/svg+xml" ? (
                    <Image
                      src={item.publicUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : item.mimeType === "application/pdf" ? (
                    <div className="flex h-full items-center justify-center text-red-600">
                      <FaFilePdf />
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-muted">
                      —
                    </div>
                  )}
                </div>
              </td>
              <td className="max-w-xs truncate px-2 py-2 font-medium">{item.filename}</td>
              <td className="whitespace-nowrap px-2 py-2 text-muted">
                {formatBytes(item.size)}
              </td>
              <td className="whitespace-nowrap px-2 py-2 text-muted">
                {new Date(item.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
