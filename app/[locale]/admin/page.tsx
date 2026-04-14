import { redirect } from "next/navigation";

import AdminHomeRootClient from "@/components/admin/AdminHomeRootClient";
import { getSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminRootPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId) {
    redirect(`/${params.locale}/admin/login`);
  }

  return <AdminHomeRootClient locale={params.locale} />;
}
