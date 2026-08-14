/**
 * @file page.tsx — /[locale]/admin/process
 * @description Server entry for the "Necə işləyirəm?" process-steps CRM: auth gate + prefetch.
 *
 * WHY: Replaces the old free-form `process.steps` SiteConfig editor with typed CRUD.
 *
 * @dependencies next/navigation, @/lib/auth/session, @/lib/services/process.service
 * @sideEffects redirect when unauthenticated
 */

import { redirect } from "next/navigation";

import { hasPermission } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { processService } from "@/lib/services/process.service";

import ProcessClient from "./ProcessClient";

export const dynamic = "force-dynamic";

export default async function AdminProcessPage({
  params,
}: {
  params: { locale: string };
}) {
  const session = await getSession();
  if (!session?.adminId || !hasPermission(session.role, "process", "read")) {
    redirect(`/${params.locale}/admin/login`);
  }

  const [steps, settings] = await Promise.all([
    processService.getStepsForAdmin(),
    processService.getSectionSettingsAdmin(),
  ]);

  return <ProcessClient initialSteps={steps} initialSettings={settings} />;
}
