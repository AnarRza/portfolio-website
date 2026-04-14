import { redirect } from "next/navigation";

import AdminHomeRootClient from "@/components/admin/AdminHomeRootClient";
import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { contactService } from "@/lib/services/contact.service";
import { newsletterService } from "@/lib/services/newsletter.service";
import { testimonialService } from "@/lib/services/testimonial.service";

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

  const role = session.role;
  const canAudit = hasPermission(role, "audit", "read");
  const canLeads = hasPermission(role, "leads", "read");

  const [auditRows, leadStats, testimonialStats, newsletterStats] =
    await Promise.all([
      canAudit
        ? prisma.auditLog.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              action: true,
              target: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
      canLeads ? contactService.getLeadStats() : Promise.resolve(null),
      testimonialService.getTestimonialStats(),
      newsletterService.getSubscriberStats(),
    ]);

  const auditSerialized = auditRows.map((r) => ({
    id: r.id,
    action: r.action,
    target: r.target,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <AdminHomeRootClient
      locale={params.locale}
      auditRows={auditSerialized}
      canSeeAuditLog={canAudit}
      leadNew={leadStats?.new ?? null}
      leadThisWeek={leadStats?.thisWeek ?? null}
      pendingTestimonials={testimonialStats.pending}
      pendingNewsletter={newsletterStats.pending}
    />
  );
}
