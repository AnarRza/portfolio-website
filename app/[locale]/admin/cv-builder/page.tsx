"use client";

import { useLocale } from "next-intl";
import { useMemo, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";

export default function CvBuilderPage() {
  const locale = useLocale();
  const loc = locale === "en" || locale === "ru" ? locale : "az";
  const [pdfLocale, setPdfLocale] = useState(loc);
  const previewSrc = useMemo(
    () => `/api/admin/cv/generate?locale=${encodeURIComponent(pdfLocale)}`,
    [pdfLocale],
  );

  return (
    <AdminLayout>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">CV Builder</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Məzmun hero və about/site config-dən gəlir. Dil seçin, önizləmə iframe-də PDF göstərilir.
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          <label className="text-sm text-gray-700 dark:text-gray-200">PDF dili</label>
          <select
            className="rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 py-1 text-sm"
            value={pdfLocale}
            onChange={(e) => setPdfLocale(e.target.value as "az" | "en" | "ru")}
          >
            <option value="az">AZ</option>
            <option value="en">EN</option>
            <option value="ru">RU</option>
          </select>
          <a
            href={previewSrc}
            className="rounded bg-primary px-4 py-2 text-sm text-white"
            download
          >
            PDF yüklə
          </a>
        </div>
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900 min-h-[720px]">
          <iframe title="CV preview" src={previewSrc} className="w-full h-[900px]" />
        </div>
      </div>
    </AdminLayout>
  );
}
