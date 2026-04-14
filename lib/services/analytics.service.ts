/**
 * @description Public page tracking + admin analytics aggregates.
 */

import { createHash } from "crypto";

import { getEnv } from "@/lib/env";
import { prisma } from "@/lib/db/prisma";
import { analyticsRepository } from "@/lib/repositories/analytics.repository";

function analyticsIpPepper(): string {
  try {
    const e = getEnv();
    return e.ANALYTICS_IP_PEPPER ?? e.SESSION_SECRET;
  } catch {
    return process.env.SESSION_SECRET ?? "dev-pepper";
  }
}

export function hashAnalyticsIp(ip: string): string {
  return createHash("sha256")
    .update(`${ip}|${analyticsIpPepper()}`)
    .digest("hex");
}

function isPublicBlogPath(path: string): boolean {
  const p = path.toLowerCase();
  return p.includes("/blog/") && !p.includes("/admin");
}

function isPublicCaseStudyPath(path: string): boolean {
  const p = path.toLowerCase();
  return p.includes("/case-studies/") && !p.includes("/admin");
}

function utcDayBounds(d: Date): { start: Date; end: Date } {
  const start = new Date(d);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

export async function recordPageView(input: {
  path: string;
  locale: string;
  referrer: string | null;
  userAgent: string | null;
  ip: string;
  sessionId: string | null;
}): Promise<void> {
  const ipHash = hashAnalyticsIp(input.ip);
  const day = new Date();
  const { start, end } = utcDayBounds(day);

  let uniqueVisits = 0;
  if (input.sessionId) {
    const prior = await analyticsRepository.countSessionViewsOnDay(input.sessionId, day);
    uniqueVisits = prior === 0 ? 1 : 0;
  } else {
    const priorIp = await prisma.pageView.count({
      where: { ipHash, createdAt: { gte: start, lt: end } },
    });
    uniqueVisits = priorIp === 0 ? 1 : 0;
  }

  await analyticsRepository.createPageView({
    path: input.path.slice(0, 2048),
    locale: input.locale.slice(0, 16),
    referrer: input.referrer?.slice(0, 2048) ?? null,
    userAgent: input.userAgent?.slice(0, 512) ?? null,
    ipHash,
    sessionId: input.sessionId?.slice(0, 128) ?? null,
  });

  await analyticsRepository.upsertDailyStatsIncrement(day, {
    totalViews: 1,
    uniqueVisits,
    blogViews: isPublicBlogPath(input.path) ? 1 : 0,
    caseStudyViews: isPublicCaseStudyPath(input.path) ? 1 : 0,
  });
}

export async function bumpContactSubmissions(): Promise<void> {
  await analyticsRepository.upsertDailyStatsIncrement(new Date(), {
    contactSubmissions: 1,
  });
}

export async function getAdminOverview(input: { from: Date; to: Date }): Promise<{
  series: { date: string; uniqueVisits: number; totalViews: number }[];
  realtimeViews: number;
  localeBreakdown: { locale: string; count: number }[];
}> {
  const seriesRows = await analyticsRepository.listDailyStatsRange(input.from, input.to);
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const realtimeViews = await analyticsRepository.countPageViewsSince(since);
  const localeBreakdown = await analyticsRepository.localeBreakdown({
    from: input.from,
    to: input.to,
  });
  return {
    series: seriesRows.map((r) => ({
      date: r.date.toISOString().slice(0, 10),
      uniqueVisits: r.uniqueVisits,
      totalViews: r.totalViews,
    })),
    realtimeViews,
    localeBreakdown,
  };
}

export async function getTopPages(input: { from: Date; to: Date; take?: number }) {
  return analyticsRepository.topPaths({
    from: input.from,
    to: input.to,
    take: input.take ?? 10,
  });
}

export async function getTopReferrers(input: { from: Date; to: Date; take?: number }) {
  return analyticsRepository.topReferrers({
    from: input.from,
    to: input.to,
    take: input.take ?? 10,
  });
}

export const analyticsService = {
  hashAnalyticsIp,
  recordPageView,
  bumpContactSubmissions,
  getAdminOverview,
  getTopPages,
  getTopReferrers,
};
