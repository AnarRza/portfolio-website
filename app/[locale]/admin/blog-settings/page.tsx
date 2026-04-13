import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

import { BlogSettingsClient } from "@/components/admin/blog/BlogSettingsClient";

export default async function AdminBlogSettingsPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "blog", "read")) {
    redirect(`/${params.locale}/admin`);
  }

  return (
    <div className="p-6 md:p-10">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Blog səhifəsi ayarları</h1>
      <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
        İctimai blog indeksindəki hero və newsletter mətnləri SiteConfig-də saxlanılır. Dəyişiklikdən sonra
        blog səhifəsi avtomatik yenilənir.
      </p>
      <div className="mt-8">
        <BlogSettingsClient />
      </div>
    </div>
  );
}
