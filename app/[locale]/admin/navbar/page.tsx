import { redirect } from "next/navigation";

export default function AdminNavbarLegacyRedirect({
  params,
}: {
  params: { locale: string };
}) {
  redirect(`/${params.locale}/admin/settings/navigation`);
}
