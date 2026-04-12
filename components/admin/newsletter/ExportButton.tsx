"use client";

import { FaDownload } from "react-icons/fa";

import type { SubscriberFilterState } from "@/components/admin/newsletter/SubscriberFilters";

export function ExportButton({ filters }: { filters: SubscriberFilterState }) {
  const run = () => {
    const p = new URLSearchParams();
    if (filters.status) p.set("status", filters.status);
    window.open(`/api/admin/newsletter/subscribers/export?${p.toString()}`, "_blank");
  };
  return (
    <button
      type="button"
      onClick={run}
      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
    >
      <FaDownload className="h-4 w-4" />
      Export CSV
    </button>
  );
}
