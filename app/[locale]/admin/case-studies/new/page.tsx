/**
 * @file page.tsx — /[locale]/admin/case-studies/new
 * @description Server entry for creating a case study (auth gate + empty form shell).
 *
 * WHY: Separates create route from edit for clearer URLs and smaller client bundles.
 * HOW: `getSession` → redirect; render `CaseStudyForm` in `AdminLayout` via page wrapper.
 * ALTERNATIVES: Modal create on list page (rejected: deep-linking requested).
 *
 * @dependencies next/navigation, @/lib/auth/session
 * @sideEffects redirect when unauthenticated
 */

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
