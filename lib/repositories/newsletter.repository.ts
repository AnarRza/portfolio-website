

import type {
  CampaignStatus,
  NewsletterCampaign,
  NewsletterSubscriber,
  Prisma,
  SubscriberStatus,
} from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

export type NewsletterSubscriberUpdatePayload = Parameters<
  (typeof prisma)["newsletterSubscriber"]["update"]
>[0]["data"];

export type NewsletterSubscriberCreatePayload = Parameters<
  (typeof prisma)["newsletterSubscriber"]["create"]
>[0]["data"];

type NewsletterSubscriberSelectResolved = NonNullable<
  Parameters<(typeof prisma)["newsletterSubscriber"]["findUnique"]>[0]["select"]
>;

const subscriberEmailLookupSelect = {
  id: true,
  email: true,
  status: true,
  confirmToken: true,
  confirmTokenAt: true,
  confirmedAt: true,
  unsubscribedAt: true,
  unsubToken: true,
  source: true,
  ipAddress: true,
  createdAt: true,
  updatedAt: true,
} satisfies NewsletterSubscriberSelectResolved;

export type NewsletterSubscriberEmailLookup = Prisma.NewsletterSubscriberGetPayload<{
  select: typeof subscriberEmailLookupSelect;
}>;

export type SubscriberRepoFilter = {
  status?: SubscriberStatus;
  search?: string;
  createdFrom?: Date;
  createdTo?: Date;
};

export type CampaignRepoFilter = {
  status?: CampaignStatus;
};

function buildSubscriberWhere(
  filter: SubscriberRepoFilter,
): Prisma.NewsletterSubscriberWhereInput {
  const clauses: Prisma.NewsletterSubscriberWhereInput[] = [];
  if (filter.status) clauses.push({ status: filter.status });
  const q = filter.search?.trim();
  if (q) {
    clauses.push({ email: { contains: q, mode: "insensitive" } });
  }
  if (filter.createdFrom || filter.createdTo) {
    clauses.push({
      createdAt: {
        ...(filter.createdFrom ? { gte: filter.createdFrom } : {}),
        ...(filter.createdTo ? { lte: filter.createdTo } : {}),
      },
    });
  }
  return clauses.length ? { AND: clauses } : {};
}

async function findSubscribers(
  filter: SubscriberRepoFilter,
  pagination: { skip: number; take: number },
): Promise<NewsletterSubscriber[]> {
  return prisma.newsletterSubscriber.findMany({
    where: buildSubscriberWhere(filter),
    orderBy: { createdAt: "desc" },
    skip: pagination.skip,
    take: pagination.take,
  });
}

async function countSubscribers(filter: SubscriberRepoFilter): Promise<number> {
  return prisma.newsletterSubscriber.count({ where: buildSubscriberWhere(filter) });
}

async function findSubscriberByEmail(
  email: string,
): Promise<NewsletterSubscriberEmailLookup | null> {
  return prisma.newsletterSubscriber.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: subscriberEmailLookupSelect,
  });
}

async function findSubscriberById(id: string): Promise<NewsletterSubscriber | null> {
  return prisma.newsletterSubscriber.findUnique({ where: { id } });
}

async function findSubscriberByToken(
  token: string,
): Promise<NewsletterSubscriber | null> {
  return prisma.newsletterSubscriber.findFirst({
    where: { confirmToken: token },
  });
}

async function findSubscriberByUnsubToken(
  token: string,
): Promise<NewsletterSubscriber | null> {
  return prisma.newsletterSubscriber.findUnique({
    where: { unsubToken: token },
  });
}

async function createSubscriber(
  data: NewsletterSubscriberCreatePayload,
): Promise<NewsletterSubscriber> {
  return prisma.newsletterSubscriber.create({ data });
}

async function updateSubscriber(
  id: string,
  data: NewsletterSubscriberUpdatePayload,
): Promise<NewsletterSubscriber> {
  return prisma.newsletterSubscriber.update({ where: { id }, data });
}

async function bulkUpdateStatus(
  ids: string[],
  status: SubscriberStatus,
): Promise<number> {
  const data: any = { status };
  if (status === "UNSUBSCRIBED") {
    data.unsubscribedAt = new Date();
  }
  const res = await prisma.newsletterSubscriber.updateMany({
    where: { id: { in: ids } },
    data,
  });
  return res.count;
}

async function deleteSubscriber(id: string): Promise<void> {
  await prisma.newsletterSubscriber.delete({ where: { id } });
}

async function bulkDelete(ids: string[]): Promise<number> {
  const res = await prisma.newsletterSubscriber.deleteMany({
    where: { id: { in: ids } },
  });
  return res.count;
}

async function countByStatus(): Promise<{
  total: number;
  active: number;
  pending: number;
  unsubscribed: number;
  bounced: number;
  thisMonth: number;
}> {
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);

  const rows = await prisma.$queryRaw<
    Array<{
      total: bigint;
      active: bigint;
      pending: bigint;
      unsubscribed: bigint;
      bounced: bigint;
      thismonth: bigint;
    }>
  >`
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (WHERE status = 'ACTIVE') AS active,
      COUNT(*) FILTER (WHERE status = 'PENDING') AS pending,
      COUNT(*) FILTER (WHERE status = 'UNSUBSCRIBED') AS unsubscribed,
      COUNT(*) FILTER (WHERE status = 'BOUNCED') AS bounced,
      COUNT(*) FILTER (WHERE "createdAt" >= ${start}) AS thismonth
    FROM "NewsletterSubscriber"
  `;
  const row = rows[0];
  const total = Number(row?.total ?? 0);
  const active = Number(row?.active ?? 0);
  const pending = Number(row?.pending ?? 0);
  const unsubscribed = Number(row?.unsubscribed ?? 0);
  const bounced = Number(row?.bounced ?? 0);
  const thisMonth = Number(row?.thismonth ?? 0);

  return { total, active, pending, unsubscribed, bounced, thisMonth };
}

async function getActiveEmailsOrdered(
  skip: number,
  take: number,
): Promise<{ id: string; email: string; unsubToken: string }[]> {
  return prisma.newsletterSubscriber.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, email: true, unsubToken: true },
    orderBy: { email: "asc" },
    skip,
    take,
  });
}

async function countActiveSubscribers(): Promise<number> {
  return prisma.newsletterSubscriber.count({ where: { status: "ACTIVE" } });
}

async function exportSubscribersCsv(filter: SubscriberRepoFilter): Promise<string> {
  const rows = await prisma.newsletterSubscriber.findMany({
    where: buildSubscriberWhere(filter),
    orderBy: { email: "asc" },
  });
  const header = [
    "id",
    "email",
    "status",
    "source",
    "createdAt",
    "confirmedAt",
    "unsubscribedAt",
  ];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        csvEscape(r.email),
        r.status,
        csvEscape(r.source ?? ""),
        r.createdAt.toISOString(),
        r.confirmedAt?.toISOString() ?? "",
        r.unsubscribedAt?.toISOString() ?? "",
      ].join(","),
    );
  }
  return lines.join("\n");
}

function csvEscape(s: string): string {
  let v = s;
  if (/^[=+\-@\t\r]/.test(v)) {
    v = "'" + v;
  }
  if (/[",\n\r]/.test(v)) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

function buildCampaignWhere(
  filter: CampaignRepoFilter,
): Prisma.NewsletterCampaignWhereInput {
  if (!filter.status) return {};
  return { status: filter.status };
}

async function findCampaigns(
  filter: CampaignRepoFilter,
  pagination: { skip: number; take: number },
): Promise<NewsletterCampaign[]> {
  return prisma.newsletterCampaign.findMany({
    where: buildCampaignWhere(filter),
    orderBy: { updatedAt: "desc" },
    skip: pagination.skip,
    take: pagination.take,
  });
}

async function countCampaigns(filter: CampaignRepoFilter): Promise<number> {
  return prisma.newsletterCampaign.count({ where: buildCampaignWhere(filter) });
}

async function findCampaignById(id: string): Promise<NewsletterCampaign | null> {
  return prisma.newsletterCampaign.findUnique({ where: { id } });
}

async function createCampaign(
  data: Prisma.NewsletterCampaignCreateInput,
): Promise<NewsletterCampaign> {
  return prisma.newsletterCampaign.create({ data });
}

async function updateCampaign(
  id: string,
  data: Prisma.NewsletterCampaignUpdateInput,
): Promise<NewsletterCampaign> {
  return prisma.newsletterCampaign.update({ where: { id }, data });
}

async function deleteCampaign(id: string): Promise<void> {
  await prisma.newsletterCampaign.delete({ where: { id } });
}

async function incrementCampaignStat(
  id: string,
  field: "openCount" | "clickCount" | "sentCount",
  by = 1,
): Promise<void> {
  await prisma.newsletterCampaign.update({
    where: { id },
    data: { [field]: { increment: by } },
  });
}

/** Next `SCHEDULED` campaign whose `scheduledAt` is due (cron dispatch). */
async function findFirstDueScheduledCampaignId(): Promise<string | null> {
  const row = await prisma.newsletterCampaign.findFirst({
    where: { status: "SCHEDULED", scheduledAt: { lte: new Date() } },
    orderBy: { scheduledAt: "asc" },
    select: { id: true },
  });
  return row?.id ?? null;
}

export const newsletterRepository = {
  findSubscribers,
  countSubscribers,
  findSubscriberByEmail,
  findSubscriberById,
  findSubscriberByToken,
  findSubscriberByUnsubToken,
  createSubscriber,
  updateSubscriber,
  bulkUpdateStatus,
  deleteSubscriber,
  bulkDelete,
  countByStatus,
  getActiveEmailsOrdered,
  countActiveSubscribers,
  exportSubscribersCsv,
  findCampaigns,
  countCampaigns,
  findCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  incrementCampaignStat,
  findFirstDueScheduledCampaignId,
};
