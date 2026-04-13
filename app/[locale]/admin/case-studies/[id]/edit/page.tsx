/**
 * @file page.tsx — /[locale]/admin/case-studies/[id]/edit
 * @description Server entry for editing a case study with Prisma-backed initial payload.
 *
 * WHY: SSR supplies full metrics graph for the editor without an extra client waterfall.
 * HOW: `getSession` → `getCaseStudyById` → 404 if missing; hydrate `CaseStudyForm`.
 * ALTERNATIVES: Client fetch by id (rejected: slower first paint).
 *
 * @dependencies next/navigation, @/lib/auth/session, @/lib/services/case-study.service
 * @sideEffects redirect when unauthenticated; notFound when missing row
 */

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
