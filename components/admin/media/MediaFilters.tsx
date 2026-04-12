/**
 * @file MediaFilters.tsx
 * @description Secondary filters: MIME class, date range, sort, filename search.
 *
 * WHY: Folder tabs handle coarse partition; these refine within a folder.
 * HOW: Controlled inputs bubble changes to parent query builder.
 * ALTERNATIVES: Single omnibar (rejected: harder for date + sort).
 *
 * @dependencies react
 * @sideEffects none
 */

"use client";

export type MediaTypeFilter = "" | "image" | "video" | "doc";
export type MediaSortBy = "createdAt" | "filename" | "size";
export type MediaSortDir = "asc" | "desc";

export function MediaFilters({
  search,
  onSearchChange,
  type,
  onTypeChange,
  dateFrom,
  dateTo,
  onDateFrom,
  onDateTo,
  sortBy,
  sortDir,
  onSortBy,
  onSortDir,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  type: MediaTypeFilter;
  onTypeChange: (v: MediaTypeFilter) => void;
  dateFrom: string;
  dateTo: string;
  onDateFrom: (v: string) => void;
  onDateTo: (v: string) => void;
  sortBy: MediaSortBy;
  sortDir: MediaSortDir;
  onSortBy: (v: MediaSortBy) => void;
  onSortDir: (v: MediaSortDir) => void;
}) {
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
      <label className="block text-xs font-medium text-gray-600 dark:text-gray-300">
        Axtarış
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Fayl adı…"
          className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
        />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
          Tip
          <select
            value={type}
            onChange={(e) => onTypeChange(e.target.value as MediaTypeFilter)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            <option value="">Hamısı</option>
            <option value="image">Şəkil</option>
            <option value="video">Video</option>
            <option value="doc">PDF</option>
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
            Tarixdən
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => onDateFrom(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
            />
          </label>
          <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
            Tarixə
            <input
              type="date"
              value={dateTo}
              onChange={(e) => onDateTo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
            />
          </label>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
          Sırala
          <select
            value={sortBy}
            onChange={(e) => onSortBy(e.target.value as MediaSortBy)}
            className="ml-2 rounded-lg border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
          >
            <option value="createdAt">Tarix</option>
            <option value="filename">Ad</option>
            <option value="size">Ölçü</option>
          </select>
        </label>
        <select
          value={sortDir}
          onChange={(e) => onSortDir(e.target.value as MediaSortDir)}
          className="rounded-lg border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
        >
          <option value="desc">Azalan</option>
          <option value="asc">Artan</option>
        </select>
      </div>
    </div>
  );
}
