"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import AdminLayout from "@/components/layout/AdminLayout";

import { AnalyticsDatePicker } from "@/components/admin/analytics/AnalyticsDatePicker";
import { LocaleBreakdown } from "@/components/admin/analytics/LocaleBreakdown";
import { ReferrersTable } from "@/components/admin/analytics/ReferrersTable";
import { StatsOverview } from "@/components/admin/analytics/StatsOverview";
import { TopPagesTable } from "@/components/admin/analytics/TopPagesTable";
import { ViewsLineChart } from "@/components/admin/analytics/ViewsLineChart";

type Overview = {
  series: { date: string; uniqueVisits: number; totalViews: number }[];
  realtimeViews: number;
  localeBreakdown: { locale: string; count: number }[];
  deviceBreakdown?: { name: string; count: number }[];
  browserBreakdown?: { name: string; count: number }[];
  themeBreakdown?: { theme: string; count: number }[];
  topEvents?: { action: string; label: string | null; count: number }[];
  utmBreakdown?: { source: string; campaign: string | null; count: number }[];
  avgTimeOnPage?: number;
};

const COLORS = ["#6366f1", "#22c55e", "#f97316", "#eab308", "#ec4899", "#8b5cf6"];

export default function AdminAnalyticsPage() {
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - 7);
    d.setUTCHours(0, 0, 0, 0);
    return d;
  });
  const [to, setTo] = useState(() => new Date());
  const [overview, setOverview] = useState<Overview | null>(null);
  const [pages, setPages] = useState<{ path: string; count: number }[]>([]);
  const [referrers, setReferrers] = useState<{ referrer: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const qs = useMemo(() => {
    const f = from.toISOString();
    const t = to.toISOString();
    return `from=${encodeURIComponent(f)}&to=${encodeURIComponent(t)}`;
  }, [from, to]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [o, p, r] = await Promise.all([
        fetch(`/api/admin/analytics/overview?${qs}`, { credentials: "include" }),
        fetch(`/api/admin/analytics/pages?${qs}`, { credentials: "include" }),
        fetch(`/api/admin/analytics/referrers?${qs}`, { credentials: "include" }),
      ]);
      if (o.ok) {
        const j = (await o.json()) as { data: Overview };
        setOverview(j.data);
      }
      if (p.ok) {
        const j = (await p.json()) as { data: { pages: { path: string; count: number }[] } };
        setPages(j.data.pages);
      }
      if (r.ok) {
        const j = (await r.json()) as {
          data: { referrers: { referrer: string; count: number }[] };
        };
        setReferrers(j.data.referrers);
      }
    } finally {
      setLoading(false);
    }
  }, [qs]);

  useEffect(() => {
    void load();
  }, [load]);

  const lineData = overview?.series ?? [];
  const pieData = (overview?.localeBreakdown ?? []).map((x) => ({
    name: x.locale,
    value: x.count,
  }));
  const deviceData = (overview?.deviceBreakdown ?? []).map((x) => ({
    name: x.name,
    value: x.count,
  }));
  const browserData = (overview?.browserBreakdown ?? []).map((x) => ({
    name: x.name,
    value: x.count,
  }));
  const themeData = (overview?.themeBreakdown ?? []).map((x) => ({
    name: x.theme,
    value: x.count,
  }));
  const utmData = overview?.utmBreakdown ?? [];
  const topEvents = overview?.topEvents ?? [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analitika Paneli</h1>
          <AnalyticsDatePicker from={from} to={to} onChange={(a, b) => { setFrom(a); setTo(b); }} />
        </div>

        {loading ? (
          <p className="text-gray-500">Yüklənir…</p>
        ) : (
          <>
            <StatsOverview
              realtime={overview?.realtimeViews ?? 0}
              totalUnique={lineData.reduce((s, x) => s + x.uniqueVisits, 0)}
              totalViews={lineData.reduce((s, x) => s + x.totalViews, 0)}
            />
            {overview?.avgTimeOnPage !== undefined && (
              <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-4 rounded-lg font-medium text-center shadow-sm">
                ⏱️ Ortalama səhifədə qalma müddəti: <span className="font-bold">{overview.avgTimeOnPage} saniyə</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ViewsLineChart>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Line type="monotone" dataKey="uniqueVisits" stroke="#6366f1" name="Unikal" />
                    <Line type="monotone" dataKey="totalViews" stroke="#94a3b8" name="Baxış" />
                  </LineChart>
                </ResponsiveContainer>
              </ViewsLineChart>
              
              <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
                 <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Dil Qırılımı</h2>
                 <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
                 <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Cihazlar</h2>
                 <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={deviceData} dataKey="value" nameKey="name" outerRadius={70} label>
                      {deviceData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
                 <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Brauzerlər</h2>
                 <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={browserData} dataKey="value" nameKey="name" outerRadius={70} label>
                      {browserData.map((_, i) => (
                        <Cell key={i} fill={COLORS[(i+2) % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
                 <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Dizayn Rejimi</h2>
                 <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={themeData} dataKey="value" nameKey="name" outerRadius={70} label>
                      {themeData.map((_, i) => (
                        <Cell key={i} fill={COLORS[(i+4) % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopPagesTable rows={pages} />
              <ReferrersTable rows={referrers} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow overflow-hidden">
                <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-4">
                  UTM Kampaniyaları (Reklamlar)
                </h2>
                {utmData.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Mənbə</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Kampaniya</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">Sayı</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {utmData.map((r, i) => (
                          <tr key={i}>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{r.source}</td>
                            <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{r.campaign || "-"}</td>
                            <td className="px-4 py-2 text-sm text-right text-gray-900 dark:text-gray-100">{r.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">UTM məlumatı tapılmadı.</p>
                )}
              </div>

              <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow overflow-hidden">
                <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-4">
                  Ən çox kliklənən düymələr / Hadisələr
                </h2>
                {topEvents.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Aksiya</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Etiket</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">Klik sayı</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {topEvents.map((r, i) => (
                          <tr key={i}>
                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100">{r.action}</td>
                            <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{r.label || "-"}</td>
                            <td className="px-4 py-2 text-sm text-right text-gray-900 dark:text-gray-100">{r.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Aktivlik hadisəsi tapılmadı.</p>
                )}
              </div>
            </div>

          </>
        )}
      </div>
    </AdminLayout>
  );
}
