import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { trustedCompanyService } from "@/lib/services/trusted-company.service";

import TrustedCompaniesClient from "./TrustedCompaniesClient";

export const dynamic = "force-dynamic";

export default async function AdminTrustedCompaniesPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (
    !session?.adminId ||
    !hasPermission(session.role, "trusted-companies", "read")
  ) {
    redirect(`/${params.locale}/admin/login`);
  }

  const [companies, settings] = await Promise.all([
    trustedCompanyService.getTrustedCompaniesForAdmin(),
    trustedCompanyService.getSectionSettingsAdmin(),
  ]);

  return (
    <TrustedCompaniesClient initialCompanies={companies} initialSettings={settings} />
  );
}
