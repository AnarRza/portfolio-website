import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";
import { serviceRepository } from "@/lib/repositories/service.repository";
import AdminServicesClient from "@/components/admin/services/AdminServicesClient";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage({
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
    serviceRepository.getSettings(),
    serviceRepository.getServices(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Xidmətlər (Services)
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Xidmətlər bölməsinin məzmununu və kartlarını idarə edin. Sürüşdürüb-buraxaraq (drag-drop) sıralamanı dəyişə bilərsiniz.
        </p>
      </div>

      <AdminServicesClient
        locale={locale}
        initialSettings={settings}
        initialItems={items}
      />
    </div>
  );
}
