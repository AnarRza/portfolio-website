

import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { contactService } from "@/lib/services/contact.service";

import LeadsClient from "./LeadsClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "leads", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const listParams: Record<string, string | undefined> = {
    page: "1",
    limit: "20",
    sortBy: "createdAt",
    sortDir: "desc",
  };

  const [stats, list] = await Promise.all([
    contactService.getLeadStats(),
    contactService.getLeadsForAdmin(listParams),
  ]);

  if (list.ok === false) {
    throw new Error(list.error);
  }

  return (
    <LeadsClient
      initialStats={stats}
      initialData={list.data}
      initialTotal={list.total}
      initialPage={list.page}
      initialTotalPages={list.totalPages}
    />
  );
}
