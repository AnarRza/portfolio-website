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
};

const COLORS = ["#6366f1", "#22c55e", "#f97316"];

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

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analitika</h1>
        <AnalyticsDatePicker from={from} to={to} onChange={(a, b) => { setFrom(a); setTo(b); }} />
        {loading ? (
          <p className="text-gray-500">Yüklənir…</p>
        ) : (
          <>
            <StatsOverview
              realtime={overview?.realtimeViews ?? 0}
              totalUnique={lineData.reduce((s, x) => s + x.uniqueVisits, 0)}
              totalViews={lineData.reduce((s, x) => s + x.totalViews, 0)}
            />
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
              <LocaleBreakdown>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={100} label>
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </LocaleBreakdown>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopPagesTable rows={pages} />
              <ReferrersTable rows={referrers} />
            </div>
            <div className="rounded-lg bg-white dark:bg-gray-800 p-4 shadow">
              <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Səhifələr (bar)
              </h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={pages.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="path" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={70} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
