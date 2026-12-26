import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";
import { statsRepository } from "@/lib/repositories/stats.repository";
import AdminStatsClient from "@/components/admin/stats/AdminStatsClient";

export const dynamic = "force-dynamic";

export default async function AdminStatsPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const user = await getSessionUser();
  if (!user || user.role === "VIEWER") {
    redirect(`/${locale}/admin/login`);
  }

  const [t, settings, items] = await Promise.all([
    getTranslations({ locale, namespace: "admin" }),
    statsRepository.getStatsSection(),
    statsRepository.getStatItems(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Statistika və Rəqəmlər (Stats)
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Ana səhifədəki &quot;Rəqəmlər&quot; (Metrics) bölməsini buradan idarə edə bilərsiniz.
        </p>
      </div>

      <AdminStatsClient
        initialSettings={settings}
        initialItems={items}
      />
    </div>
  );
}
