/**
 * @file page.tsx — /[locale]/admin/newsletter
 * @description Server entry for newsletter admin: auth gate + parallel stats/list prefetch for client shell.
 *
 * WHY: Keeps first paint data-rich without client waterfall on critical admin surfaces.
 * HOW: `getSession` → redirect if missing → `Promise.all` stats + subscribers + campaigns.
 * ALTERNATIVES: Client-only fetch (rejected: slower first load).
 *
 * @dependencies next/navigation, @/lib/auth/session, @/lib/services/newsletter.service
 * @sideEffects none (read-only)
 */

import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { newsletterService } from "@/lib/services/newsletter.service";

import NewsletterClient from "./NewsletterClient";

export const dynamic = "force-dynamic";

export default async function NewsletterAdminPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { tab?: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "newsletter", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const [stats, subRes, campRes] = await Promise.all([
    newsletterService.getSubscriberStats(),
    newsletterService.getSubscribers({ page: "1", limit: "20" }),
    newsletterService.getCampaigns({ page: "1", limit: "20" }),
  ]);

  if (!subRes.ok || !campRes.ok) {
    throw new Error("Failed to load newsletter admin data");
  }

  const initialTab =
    searchParams.tab === "campaigns" ? ("campaigns" as const) : ("subscribers" as const);

  return (
    <NewsletterClient
      initialStats={stats}
      initialSubscribers={subRes.data}
      initialSubTotal={subRes.total}
      initialCampaigns={campRes.data}
      initialCampTotal={campRes.total}
      initialTab={initialTab}
    />
  );
}
