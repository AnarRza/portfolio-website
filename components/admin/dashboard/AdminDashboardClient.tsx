"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaBlog,
  FaComments,
  FaEnvelope,
  FaHistory,
  FaProjectDiagram,
} from "react-icons/fa";
import type { IconType } from "react-icons";

import AdminLayout from "@/components/layout/AdminLayout";
import { formatRelativeTimeFromIso } from "@/lib/utils/relative-time";

type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; data: T };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readFiniteNumber(obj: Record<string, unknown>, key: string): number | undefined {
  const v = obj[key];
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

function parseBlogStats(data: unknown): { total: number; published: number; drafts: number } | null {
  if (!isRecord(data)) return null;
  const stats = data.stats;
  if (!isRecord(stats)) return null;
  const total = readFiniteNumber(stats, "total");
  const published = readFiniteNumber(stats, "published");
  const drafts = readFiniteNumber(stats, "drafts");
  if (total === undefined || published === undefined || drafts === undefined) return null;
  return { total, published, drafts };
}

function parseCaseStudyStats(
  data: unknown,
): { total: number; published: number; draft: number } | null {
  if (!isRecord(data)) return null;
  const total = readFiniteNumber(data, "total");
  const published = readFiniteNumber(data, "published");
  const draft = readFiniteNumber(data, "draft");
  if (total === undefined || published === undefined || draft === undefined) return null;
  return { total, published, draft };
}

function parseTestimonialStats(
  data: unknown,
): { total: number; pending: number; approved: number } | null {
  if (!isRecord(data)) return null;
  const total = readFiniteNumber(data, "total");
  const pending = readFiniteNumber(data, "pending");
  const approved = readFiniteNumber(data, "approved");
  if (total === undefined || pending === undefined || approved === undefined) return null;
  return { total, pending, approved };
}

function parseLeadStats(data: unknown): { total: number; newCount: number } | null {
  if (!isRecord(data)) return null;
  const total = readFiniteNumber(data, "total");
  const newCount = readFiniteNumber(data, "new");
  if (total === undefined || newCount === undefined) return null;
  return { total, newCount };
}

type AuditRow = {
  id: string;
  adminId: string;
  action: string;
  target: string | null;
  before: unknown;
  after: unknown;
  ip: string | null;
  createdAt: string;
};

function parseAuditResponse(data: unknown): AuditRow[] | null {
  if (!isRecord(data)) return null;
  const rows = data.rows;
  if (!Array.isArray(rows)) return null;
  const out: AuditRow[] = [];
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const id = row.id;
    const adminId = row.adminId;
    const action = row.action;
    const createdAt = row.createdAt;
    if (typeof id !== "string" || typeof adminId !== "string") continue;
    if (typeof action !== "string" || typeof createdAt !== "string") continue;
    out.push({
      id,
      adminId,
      action,
      target: typeof row.target === "string" ? row.target : null,
      before: row.before,
      after: row.after,
      ip: typeof row.ip === "string" ? row.ip : null,
      createdAt,
    });
  }
  return out;
}

function iconForAuditAction(action: string): IconType {
  const a = action.toLowerCase();
  if (a.includes("blog")) return FaBlog;
  if (a.includes("case_study") || a.includes("case.study")) return FaProjectDiagram;
  if (a.includes("testimonial")) return FaComments;
  if (a.includes("contact")) return FaEnvelope;
  return FaHistory;
}

function StatCardSkeleton() {
  return (
    <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
      <div className="mb-4 flex items-center justify-between">
        <div className="h-12 w-12 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-600" />
      </div>
      <div className="h-4 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-600" />
      <div className="mt-3 h-9 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-600" />
      <div className="mt-2 h-4 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-600" />
    </div>
  );
}

function StatCard({
  title,
  icon: Icon,
  color,
  state,
}: {
  title: string;
  icon: IconType;
  color: string;
  state: AsyncState<{ value: number; hint: string }>;
}) {
  if (state.status === "ok") {
    return (
      <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <div className={`${color} rounded-lg p-3`}>
            <Icon className="text-2xl text-white" />
          </div>
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-100">{title}</h3>
        <p className="mt-2 text-3xl font-bold text-gray-800 dark:text-white">
          {state.data.value}
        </p>
        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{state.data.hint}</p>
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <div className={`${color} rounded-lg p-3`}>
            <Icon className="text-2xl text-white" />
          </div>
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-100">{title}</h3>
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">{state.message}</p>
      </div>
    );
  }
  return <StatCardSkeleton />;
}

export default function AdminDashboardClient() {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";

  const [blog, setBlog] = useState<AsyncState<{ value: number; hint: string }>>({
    status: "loading",
  });
  const [projects, setProjects] = useState<AsyncState<{ value: number; hint: string }>>({
    status: "loading",
  });
  const [testimonials, setTestimonials] = useState<AsyncState<{ value: number; hint: string }>>({
    status: "loading",
  });
  const [leads, setLeads] = useState<AsyncState<{ value: number; hint: string }>>({
    status: "loading",
  });
  const [activity, setActivity] = useState<AsyncState<{ rows: AuditRow[] }>>({
    status: "loading",
  });

  const [nowTick, setNowTick] = useState(() => Date.now());

  const load = useCallback(async () => {
    setBlog({ status: "loading" });
    setProjects({ status: "loading" });
    setTestimonials({ status: "loading" });
    setLeads({ status: "loading" });
    setActivity({ status: "loading" });

    const blogUrl = `/api/admin/blog?${new URLSearchParams({ page: "1", limit: "1" }).toString()}`;
    const settled = await Promise.allSettled([
      fetch(blogUrl, { credentials: "include" }).then(async (res) => {
        if (!res.ok) throw new Error("blog");
        const parsed = parseBlogStats(await res.json());
        if (!parsed) throw new Error("blog");
        return parsed;
      }),
      fetch("/api/admin/case-studies/stats", { credentials: "include" }).then(async (res) => {
        if (!res.ok) throw new Error("case-studies");
        const parsed = parseCaseStudyStats(await res.json());
        if (!parsed) throw new Error("case-studies");
        return parsed;
      }),
      fetch("/api/admin/testimonials/stats", { credentials: "include" }).then(async (res) => {
        if (!res.ok) throw new Error("testimonials");
        const parsed = parseTestimonialStats(await res.json());
        if (!parsed) throw new Error("testimonials");
        return parsed;
      }),
      fetch("/api/admin/leads/stats", { credentials: "include" }).then(async (res) => {
        if (!res.ok) throw new Error("leads");
        const parsed = parseLeadStats(await res.json());
        if (!parsed) throw new Error("leads");
        return parsed;
      }),
      fetch("/api/admin/audit-log?page=1", { credentials: "include" }).then(async (res) => {
        if (!res.ok) throw new Error("audit");
        const parsed = parseAuditResponse(await res.json());
        if (parsed === null) throw new Error("audit");
        return parsed;
      }),
    ]);

    const errMsg = "Məlumat yüklənmədi";

    if (settled[0].status === "fulfilled") {
      const b = settled[0].value;
      setBlog({
        status: "ok",
        data: {
          value: b.total,
          hint: `${b.published} dərc · ${b.drafts} qaralama`,
        },
      });
    } else {
      setBlog({ status: "error", message: errMsg });
    }

    if (settled[1].status === "fulfilled") {
      const c = settled[1].value;
      setProjects({
        status: "ok",
        data: {
          value: c.total,
          hint: `${c.published} dərc · ${c.draft} qaralama`,
        },
      });
    } else {
      setProjects({ status: "error", message: errMsg });
    }

    if (settled[2].status === "fulfilled") {
      const t = settled[2].value;
      const hint =
        t.pending > 0
          ? `${t.pending} gözləyir · ${t.approved} təsdiq`
          : `${t.approved} təsdiq`;
      setTestimonials({
        status: "ok",
        data: { value: t.total, hint },
      });
    } else {
      setTestimonials({ status: "error", message: errMsg });
    }

    if (settled[3].status === "fulfilled") {
      const l = settled[3].value;
      setLeads({
        status: "ok",
        data: {
          value: l.total,
          hint: `${l.newCount} yeni mesaj`,
        },
      });
    } else {
      setLeads({ status: "error", message: errMsg });
    }

    if (settled[4].status === "fulfilled") {
      const rows = settled[4].value.slice(0, 10);
      setActivity({ status: "ok", data: { rows } });
    } else {
      setActivity({ status: "error", message: errMsg });
    }

    setNowTick(Date.now());
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const activityRows = useMemo(() => {
    if (activity.status !== "ok") return [];
    return activity.data.rows;
  }, [activity]);

  const relativeFor = useCallback(
    (iso: string) => formatRelativeTimeFromIso(iso, locale, nowTick),
    [locale, nowTick],
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
          >
            Yenilə
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Blog Posts"
            icon={FaBlog}
            color="bg-blue-500"
            state={blog}
          />
          <StatCard
            title="Projects"
            icon={FaProjectDiagram}
            color="bg-purple-500"
            state={projects}
          />
          <StatCard
            title="Testimonials"
            icon={FaComments}
            color="bg-green-500"
            state={testimonials}
          />
          <StatCard
            title="Messages"
            icon={FaEnvelope}
            color="bg-orange-500"
            state={leads}
          />
        </div>

        <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
            Recent Activity
          </h2>
          {activity.status === "loading" ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center gap-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-700"
                >
                  <div className="h-10 w-10 rounded-lg bg-gray-200 dark:bg-gray-600" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 max-w-md flex-1 rounded bg-gray-200 dark:bg-gray-600" />
                    <div className="h-3 w-24 rounded bg-gray-200 dark:bg-gray-600" />
                  </div>
                </div>
              ))}
            </div>
          ) : activity.status === "error" ? (
            <p className="text-sm text-red-600 dark:text-red-400">{activity.message}</p>
          ) : activityRows.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-300">Hələ heç bir fəaliyyət yoxdur</p>
          ) : (
            <div className="space-y-4">
              {activityRows.map((row) => {
                const ActIcon = iconForAuditAction(row.action);
                return (
                  <div
                    key={row.id}
                    className="flex items-center gap-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-700"
                  >
                    <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900">
                      <ActIcon className="text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-800 dark:text-white">
                        {row.action}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {relativeFor(row.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Link
            href={`/${locale}/admin/blog/new`}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white shadow-lg transition-all hover:shadow-xl"
          >
            <FaBlog className="mb-2 text-3xl" />
            <p className="font-bold">Create Blog Post</p>
          </Link>
          <Link
            href={`/${locale}/admin/case-studies/new`}
            className="rounded-xl bg-gradient-to-r from-green-600 to-teal-600 p-6 text-white shadow-lg transition-all hover:shadow-xl"
          >
            <FaProjectDiagram className="mb-2 text-3xl" />
            <p className="font-bold">Add Project</p>
          </Link>
          <Link
            href={`/${locale}/admin/leads`}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-red-600 p-6 text-white shadow-lg transition-all hover:shadow-xl"
          >
            <FaEnvelope className="mb-2 text-3xl" />
            <p className="font-bold">View Messages</p>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
