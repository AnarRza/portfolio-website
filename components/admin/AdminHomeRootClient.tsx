"use client";

import Link from "next/link";

import SiteStructurePreview from "@/components/admin/shared/SiteStructurePreview";
import AdminLayout from "@/components/layout/AdminLayout";

type Props = {
  locale: string;
};

export default function AdminHomeRootClient({ locale }: Props) {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Admin Panel
            </h1>
            <p className="mt-1 text-gray-600 dark:text-gray-300">
              Sayt strukturu və tez keçidlər
            </p>
          </div>
          <Link
            href={`/${locale}/admin/dashboard`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:border-primary hover:text-primary dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:border-primary"
          >
            Dashboard →
          </Link>
        </div>
        <SiteStructurePreview />
      </div>
    </AdminLayout>
  );
}
