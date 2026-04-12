import { redirect } from "next/navigation";

export default function AdminFooterConfigLegacyRedirect({
  params,
}: {
  params: { locale: string };
}) {
  redirect(`/${params.locale}/admin/settings/navigation`);
}
