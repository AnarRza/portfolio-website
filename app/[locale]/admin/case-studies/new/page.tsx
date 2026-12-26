import { redirect } from "next/navigation";

import { CaseStudyForm } from "@/components/admin/case-studies/CaseStudyForm";
import AdminLayout from "@/components/layout/AdminLayout";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudyNewPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "case-studies", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-4xl space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Yeni case study
        </h1>
        <CaseStudyForm mode="new" locale={params.locale} initial={null} />
      </div>
    </AdminLayout>
  );
}
