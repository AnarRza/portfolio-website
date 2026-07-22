/**
 * @description Prisma accessors for `PageView` and `DailyStats`.
 */

import type { DailyStats, PageView, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

function utcDayStart(d: Date): Date {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

async function createPageView(data: Prisma.PageViewCreateInput): Promise<PageView> {
  return prisma.pageView.create({ data });
}

async function countSessionViewsOnDay(sessionId: string | null, day: Date): Promise<number> {
  if (!sessionId) return 0;
  const start = utcDayStart(day);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return prisma.pageView.count({
    where: {
      sessionId,
      createdAt: { gte: start, lt: end },
    },
  });
}

async function upsertDailyStatsIncrement(
  day: Date,
  patch: {
    totalViews?: number;
    uniqueVisits?: number;
    blogViews?: number;
    caseStudyViews?: number;
    contactSubmissions?: number;
  },
): Promise<DailyStats> {
  const date = utcDayStart(day);
  const row = await prisma.dailyStats.upsert({
    where: { date },
    create: {
      date,
      totalViews: patch.totalViews ?? 0,
      uniqueVisits: patch.uniqueVisits ?? 0,
      blogViews: patch.blogViews ?? 0,
      caseStudyViews: patch.caseStudyViews ?? 0,
      contactSubmissions: patch.contactSubmissions ?? 0,
    },
    update: {
      totalViews: { increment: patch.totalViews ?? 0 },
      uniqueVisits: { increment: patch.uniqueVisits ?? 0 },
      blogViews: { increment: patch.blogViews ?? 0 },
      caseStudyViews: { increment: patch.caseStudyViews ?? 0 },
      contactSubmissions: { increment: patch.contactSubmissions ?? 0 },
    },
  });
  return row;
}

async function listDailyStatsRange(from: Date, to: Date): Promise<DailyStats[]> {
  return prisma.dailyStats.findMany({
    where: { date: { gte: utcDayStart(from), lte: utcDayStart(to) } },
    orderBy: { date: "asc" },
  });
}

async function countPageViewsSince(since: Date): Promise<number> {
  return prisma.pageView.count({ where: { createdAt: { gte: since } } });
}

async function topPaths(params: {
  from: Date;
  to: Date;
  take: number;
}): Promise<{ path: string; count: number }[]> {
  const rows = await prisma.pageView.groupBy({
    by: ["path"],
    where: { createdAt: { gte: params.from, lte: params.to } },
    _count: { path: true },
    orderBy: { _count: { path: "desc" } },
    take: params.take,
  });
  return rows.map((r) => ({ path: r.path, count: r._count.path }));
}

async function topReferrers(params: {
  from: Date;
  to: Date;
  take: number;
}): Promise<{ referrer: string; count: number }[]> {
  const rows = await prisma.pageView.groupBy({
    by: ["referrer"],
    where: {
      createdAt: { gte: params.from, lte: params.to },
      referrer: { not: null },
    },
    _count: { referrer: true },
    orderBy: { _count: { referrer: "desc" } },
    take: params.take,
  });
  return rows
    .filter((r) => r.referrer)
    .map((r) => ({ referrer: r.referrer as string, count: r._count.referrer }));
}

async function localeBreakdown(params: {
  from: Date;
  to: Date;
}): Promise<{ locale: string; count: number }[]> {
  const rows = await prisma.pageView.groupBy({
    by: ["locale"],
    where: { createdAt: { gte: params.from, lte: params.to } },
    _count: { locale: true },
    orderBy: { _count: { locale: "desc" } },
  });
  return rows.map((r) => ({ locale: r.locale, count: r._count.locale }));
}

async function createAnalyticsEvent(data: Prisma.AnalyticsEventCreateInput) {
  return prisma.analyticsEvent.create({ data });
}

async function listPageViewsRange(from: Date, to: Date): Promise<PageView[]> {
  return prisma.pageView.findMany({
    where: { createdAt: { gte: from, lte: to } },
  });
}

async function listAnalyticsEventsRange(from: Date, to: Date) {
  return prisma.analyticsEvent.findMany({
    where: { createdAt: { gte: from, lte: to } },
  });
}

export const analyticsRepository = {
  createPageView,
  countSessionViewsOnDay,
  upsertDailyStatsIncrement,
  listDailyStatsRange,
  countPageViewsSince,
  topPaths,
  topReferrers,
  localeBreakdown,
  createAnalyticsEvent,
  listPageViewsRange,
  listAnalyticsEventsRange,
};
