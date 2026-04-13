/**
 * @file page.tsx — /[locale]/admin/case-studies
 * @description Server entry for case study CRM list with auth gate and parallel prefetch.
 *
 * WHY: Fast first paint for admin without client-only spinners.
 * HOW: `getSession` → redirect; `Promise.all` stats + first page.
 * ALTERNATIVES: Client-only admin (rejected: matches testimonials/leads pattern).
 *
 * @dependencies next/navigation, @/lib/auth/session, @/lib/services/case-study.service
 * @sideEffects redirect when unauthenticated
 */

import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { caseStudyService } from "@/lib/services/case-study.service";

import CaseStudiesClient from "@/components/admin/case-studies/CaseStudiesClient";

export const dynamic = "force-dynamic";

export default async function AdminCaseStudiesPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "case-studies", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const listParams: Record<string, string | undefined> = {
    page: "1",
    limit: "20",
    sortBy: "createdAt",
    sortDir: "desc",
  };

  const [stats, list] = await Promise.all([
    caseStudyService.getCaseStudyStats(),
    caseStudyService.getCaseStudiesForAdmin(listParams),
  ]);

  if (list.ok === false) {
    throw new Error(list.error);
  }

  return (
    <CaseStudiesClient
      locale={params.locale}
      initialStats={stats}
      initialData={list.data}
      initialTotal={list.total}
      initialPage={list.page}
    />
  );
}
