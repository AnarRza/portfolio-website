/**
 * @file page.tsx — /[locale]/admin/settings/team
 * @description SUPER_ADMIN team management (server gate + client table).
 */

import { redirect } from "next/navigation";

import AdminLayout from "@/components/layout/AdminLayout";
import { TeamSettingsClient } from "@/components/admin/team/TeamSettingsClient";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage({
  params,
}: {
  params: { locale: string };
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/${params.locale}/admin/login`);
  }
  if (user.role !== "SUPER_ADMIN") {
    redirect(`/${params.locale}/admin/unauthorized`);
  }

  return (
    <AdminLayout>
      <TeamSettingsClient actorId={user.id} />
    </AdminLayout>
  );
}
