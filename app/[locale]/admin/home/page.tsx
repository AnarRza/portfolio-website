import { redirect } from "next/navigation";

import AdminHomeClient from "@/components/admin/home/AdminHomeClient";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

/**
 * Server gate mirrors API `requireAdmin` + `hasPermission(..., "site", "read")`
 * before rendering the client workspace.
 */
export default async function AdminHomePage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || session.totpPending === true) {
    redirect(`/${params.locale}/admin/login`);
  }
  if (!hasPermission(session.role, "site", "read")) {
    redirect(`/${params.locale}/admin/unauthorized`);
  }

  const canUpdate = hasPermission(session.role, "site", "update");

  return <AdminHomeClient canUpdate={canUpdate} />;
}
