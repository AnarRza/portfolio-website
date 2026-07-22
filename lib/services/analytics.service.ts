/**
 * @description Public page tracking + admin analytics aggregates.
 */

import { createHash } from "crypto";
import { UAParser } from "ua-parser-js";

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
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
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
    utmSource: input.utmSource?.slice(0, 128) ?? null,
    utmMedium: input.utmMedium?.slice(0, 128) ?? null,
    utmCampaign: input.utmCampaign?.slice(0, 128) ?? null,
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
  deviceBreakdown: { name: string; count: number }[];
  browserBreakdown: { name: string; count: number }[];
  themeBreakdown: { theme: string; count: number }[];
  topEvents: { action: string; label: string | null; count: number }[];
  utmBreakdown: { source: string; campaign: string | null; count: number }[];
  avgTimeOnPage: number;
}> {
  const seriesRows = await analyticsRepository.listDailyStatsRange(input.from, input.to);
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const realtimeViews = await analyticsRepository.countPageViewsSince(since);
  const localeBreakdown = await analyticsRepository.localeBreakdown({
    from: input.from,
    to: input.to,
  });

  const pageViews = await analyticsRepository.listPageViewsRange(input.from, input.to);
  const events = await analyticsRepository.listAnalyticsEventsRange(input.from, input.to);

  const deviceCounts: Record<string, number> = {};
  const browserCounts: Record<string, number> = {};
  const utmCounts: Record<string, number> = {};

  for (const pv of pageViews) {
    if (pv.userAgent) {
      const parser = new UAParser(pv.userAgent);
      const dev = parser.getDevice().type || "desktop";
      const brw = parser.getBrowser().name || "Unknown";
      deviceCounts[dev] = (deviceCounts[dev] || 0) + 1;
      browserCounts[brw] = (browserCounts[brw] || 0) + 1;
    } else {
      deviceCounts["desktop"] = (deviceCounts["desktop"] || 0) + 1;
      browserCounts["Unknown"] = (browserCounts["Unknown"] || 0) + 1;
    }

    if (pv.utmSource) {
      const key = `${pv.utmSource}|${pv.utmCampaign || ""}`;
      utmCounts[key] = (utmCounts[key] || 0) + 1;
    }
  }

  const deviceBreakdown = Object.entries(deviceCounts).map(([name, count]) => ({ name, count })).sort((a,b)=>b.count-a.count);
  const browserBreakdown = Object.entries(browserCounts).map(([name, count]) => ({ name, count })).sort((a,b)=>b.count-a.count).slice(0,5);
  const utmBreakdown = Object.entries(utmCounts).map(([k, count]) => {
    const [source, campaign] = k.split("|");
    return { source, campaign: campaign || null, count };
  }).sort((a,b)=>b.count-a.count).slice(0, 5);

  const themeCounts: Record<string, number> = {};
  const eventCounts: Record<string, number> = {};
  let totalTime = 0;
  let timeEventsCount = 0;

  for (const ev of events) {
    if (ev.category === "preference" && ev.action === "theme_change" && ev.label) {
      themeCounts[ev.label] = (themeCounts[ev.label] || 0) + 1;
    } else if (ev.category === "engagement" && ev.action === "time_on_page" && ev.value) {
      totalTime += ev.value;
      timeEventsCount++;
    } else {
      const key = `${ev.action}|${ev.label || ""}`;
      eventCounts[key] = (eventCounts[key] || 0) + 1;
    }
  }

  const themeBreakdown = Object.entries(themeCounts).map(([theme, count]) => ({ theme, count })).sort((a,b)=>b.count-a.count);
  const topEvents = Object.entries(eventCounts).map(([k, count]) => {
    const [action, label] = k.split("|");
    return { action, label: label || null, count };
  }).sort((a,b)=>b.count-a.count).slice(0, 10);

  const avgTimeOnPage = timeEventsCount > 0 ? Math.round(totalTime / timeEventsCount) : 0;

  return {
    series: seriesRows.map((r) => ({
      date: r.date.toISOString().slice(0, 10),
      uniqueVisits: r.uniqueVisits,
      totalViews: r.totalViews,
    })),
    realtimeViews,
    localeBreakdown,
    deviceBreakdown,
    browserBreakdown,
    themeBreakdown,
    topEvents,
    utmBreakdown,
    avgTimeOnPage,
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

export async function recordEvent(input: {
  category: string;
  action: string;
  label?: string | null;
  value?: number | null;
  path: string;
  ip: string;
  sessionId?: string | null;
}): Promise<void> {
  const ipHash = hashAnalyticsIp(input.ip);
  await analyticsRepository.createAnalyticsEvent({
    category: input.category.slice(0, 128),
    action: input.action.slice(0, 128),
    label: input.label?.slice(0, 512) ?? null,
    value: input.value ?? null,
    path: input.path.slice(0, 2048),
    ipHash,
    sessionId: input.sessionId?.slice(0, 128) ?? null,
  });
}

export const analyticsService = {
  hashAnalyticsIp,
  recordPageView,
  recordEvent,
  bumpContactSubmissions,
  getAdminOverview,
  getTopPages,
  getTopReferrers,
};
