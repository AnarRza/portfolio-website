import type { SubscriberStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { AuditAction } from "@/lib/audit/actions";
import { logAction } from "@/lib/audit/log";
import { newsletterRepository } from "@/lib/repositories/newsletter.repository";
import { revalidateNewsletterAdmin } from "./newsletter-shared";

export async function exportSubscribersCsv(
  raw: Record<string, string | undefined>,
): Promise<string> {
  const { SubscriberFilterSchema } = await import("@/lib/validations/newsletter.schema");
  const parsed = SubscriberFilterSchema.pick({ status: true }).safeParse(raw);
  const st = parsed.success ? (parsed.data.status as string | undefined) : undefined;
  const status = st && st.length > 0 ? (st as SubscriberStatus) : undefined;
  return newsletterRepository.exportSubscribersCsv({ status });
}

export async function importSubscribersCsv(
  csvText: string,
  adminId: string,
  ip?: string,
): Promise<{ added: number; skipped: number; errors: number }> {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  let added = 0;
  let skipped = 0;
  let errors = 0;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;

  const validEmails = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const parts = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    if (i === 0 && parts[0]?.toLowerCase() === "email") continue;
    const emailRaw = parts[0];
    if (!emailRaw) continue;
    const email = emailRaw.toLowerCase();
    if (!emailRe.test(email)) {
      errors += 1;
      continue;
    }
    validEmails.add(email);
  }

  const emailsToProcess = Array.from(validEmails);
  if (emailsToProcess.length > 0) {
    const existing = await import("@/lib/db/prisma").then((m) =>
      m.prisma.newsletterSubscriber.findMany({
        where: { email: { in: emailsToProcess } },
        select: { id: true, email: true, status: true },
      })
    );

    const existingMap = new Map(existing.map((e) => [e.email, e]));
    const toUpdate: string[] = [];
    const toCreate: string[] = [];

    for (const email of emailsToProcess) {
      const ex = existingMap.get(email);
      if (ex) {
        if (ex.status === "ACTIVE") {
          skipped += 1;
        } else {
          toUpdate.push(ex.id);
          added += 1;
        }
      } else {
        toCreate.push(email);
        added += 1;
      }
    }

    if (toUpdate.length > 0) {
      await import("@/lib/db/prisma").then((m) =>
        m.prisma.newsletterSubscriber.updateMany({
          where: { id: { in: toUpdate } },
          data: {
            status: "ACTIVE",
            confirmedAt: new Date(),
            confirmToken: null,
            confirmTokenAt: null,
          },
        })
      );
    }

    if (toCreate.length > 0) {
      await import("@/lib/db/prisma").then((m) =>
        m.prisma.newsletterSubscriber.createMany({
          data: toCreate.map((email) => ({
            email,
            status: "ACTIVE",
            confirmedAt: new Date(),
            source: "import",
          })),
          skipDuplicates: true,
        })
      );
    }
  }

  logAction(
    adminId,
    AuditAction.NEWSLETTER_SUBSCRIBER_IMPORT,
    "csv",
    null,
    { added, skipped, errors },
    ip,
  );
  revalidateNewsletterAdmin();
  return { added, skipped, errors };
}

export const csvService = {
  exportSubscribersCsv,
  importSubscribersCsv,
};
