"use client";

import Link from "next/link";

import type { AdminBreadcrumbItem } from "@/lib/admin/admin-page-chrome";

export type AdminBreadcrumbProps = {
  items: AdminBreadcrumbItem[];
};

export default function AdminBreadcrumb({ items }: AdminBreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.href}-${idx}`} className="flex items-center gap-1">
              {idx > 0 ? (
                <span className="text-gray-400 dark:text-gray-500" aria-hidden>
                  /
                </span>
              ) : null}
              {isLast ? (
                <span
                  className="truncate font-semibold text-gray-900 dark:text-white"
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="truncate font-medium text-primary hover:underline"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
