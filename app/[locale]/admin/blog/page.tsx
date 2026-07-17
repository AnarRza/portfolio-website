"use client";



import { useLocale } from "next-intl";
import AdminLayout from "@/components/layout/AdminLayout";

import BlogAdminListTab from "@/components/admin/blog/BlogAdminListTab";

export default function BlogAdminPage() {
  const locale = useLocale();

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
            Blog İdarəetmə
          </h1>
          <p className="text-gray-600 dark:text-gray-100">
            Blog yazılarını əlavə edin və redaktə edin
          </p>
        </div>

        <BlogAdminListTab locale={locale} />
      </div>
    </AdminLayout>
  );
}
