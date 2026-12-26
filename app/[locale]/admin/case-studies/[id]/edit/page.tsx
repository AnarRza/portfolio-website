import { notFound, redirect } from "next/navigation";

import { CaseStudyForm } from "@/components/admin/case-studies/CaseStudyForm";
import AdminLayout from "@/components/layout/AdminLayout";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { caseStudyService } from "@/lib/services/case-study.service";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudyEditPage({
  params,
}: {
  params: { locale: string; id: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "case-studies", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const row = await caseStudyService.getCaseStudyById(params.id);
  if (!row) notFound();

  return (
    <AdminLayout>
      <div className="mx-auto max-w-4xl space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Case study redaktəsi
        </h1>
        <CaseStudyForm
          mode="edit"
          locale={params.locale}
          caseStudyId={row.id}
          initial={row}
        />
      </div>
    </AdminLayout>
  );
}
