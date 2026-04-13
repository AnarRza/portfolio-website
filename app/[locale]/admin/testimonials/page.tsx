/**
 * @file page.tsx — /[locale]/admin/testimonials
 * @description Server entry for testimonial CRM: auth gate + parallel stats/list prefetch.
 *
 * WHY: Fast first paint for moderation queues without client-only spinners.
 * HOW: `getSession` → redirect; `Promise.all` stats + first page list.
 * ALTERNATIVES: Client-only admin (rejected: skeleton/SSR pattern from leads).
 *
 * @dependencies next/navigation, @/lib/auth/session, @/lib/services/testimonial.service
 * @sideEffects redirect when unauthenticated
 */

import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { testimonialService } from "@/lib/services/testimonial.service";

import TestimonialsClient from "./TestimonialsClient";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "testimonials", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const listParams: Record<string, string | undefined> = {
    page: "1",
    limit: "20",
    sortBy: "createdAt",
    sortDir: "desc",
  };

  const [stats, list] = await Promise.all([
    testimonialService.getTestimonialStats(),
    testimonialService.getTestimonialsForAdmin(listParams),
  ]);

  if (list.ok === false) {
    throw new Error(list.error);
  }

  return (
    <TestimonialsClient
      initialStats={stats}
      initialData={list.data}
      initialTotal={list.total}
      initialPage={list.page}
    />
  );
}
