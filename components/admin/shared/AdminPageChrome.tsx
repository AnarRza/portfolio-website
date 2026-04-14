"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { resolveAdminChrome } from "@/lib/admin/admin-page-chrome";

import AdminBreadcrumb from "./AdminBreadcrumb";
import { useAdminChromePreview } from "./AdminChromeContext";
import PreviewButton from "./PreviewButton";

function localeFromPath(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first === "en" || first === "ru" || first === "az" ? first : "az";
}

export default function AdminPageChrome() {
  const pathname = usePathname();
  const { previewOverride } = useAdminChromePreview();

  const locale = useMemo(() => localeFromPath(pathname), [pathname]);

  const chrome = useMemo(() => resolveAdminChrome(pathname), [pathname]);

  const preview = previewOverride ?? chrome?.preview ?? null;

  if (!chrome) return null;

  return (
    <div className="sticky top-0 z-30 -mx-6 mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-100/95 px-6 py-3 backdrop-blur dark:border-gray-700 dark:bg-gray-900/95">
      <AdminBreadcrumb items={chrome.breadcrumbs} />
      {preview ? (
        <PreviewButton
          locale={locale}
          href={preview.path}
          section={preview.section}
        />
      ) : null}
    </div>
  );
}
