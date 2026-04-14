/**
 * @file CaseStudiesClient.tsx
 * @description Client shell for `/admin/case-studies`: stats, filters, table, and navigation.
 *
 * WHY: Keeps server page thin while preserving interactive list UX (pagination + filters).
 * HOW: Fetches `/api/admin/case-studies` when query deps change; debounced filters optional.
 * ALTERNATIVES: React Query (rejected: not used in adjacent admin pages).
 *
 * @dependencies @/components/layout/AdminLayout, @/components/ToastProvider
 * @sideEffects fetch to admin APIs
 */

"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CaseStudyFilters } from "@/components/admin/case-studies/CaseStudyFilters";
import {
  CaseStudyStatCards,
  type CaseStudyStatFilter,
} from "@/components/admin/case-studies/CaseStudyStatCards";
import { CaseStudiesTable } from "@/components/admin/case-studies/CaseStudiesTable";
import { AdminErrorState } from "@/components/admin/shared/AdminErrorState";
import AdminLayout from "@/components/layout/AdminLayout";
import { useToast } from "@/components/ToastProvider";
import type { CaseStudyAdminRow } from "@/lib/services/case-study.service";
import {
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
} from "@/lib/utils/admin-errors";

type Stats = {
  total: number;
  published: number;
  draft: number;
  archived: number;
  featured: number;
};

type SortKey = "createdAt" | "updatedAt" | "sortOrder" | "publishedAt";
type SortDir = "asc" | "desc";

export default function CaseStudiesClient({
  locale,
  initialStats,
  initialData,
  initialTotal,
  initialPage,
}: {
  locale: string;
  initialStats: Stats;
  initialData: CaseStudyAdminRow[];
  initialTotal: number;
  initialPage: number;
}) {
  const { toast } = useToast();
  const [stats, setStats] = useState(initialStats);
  const [rows, setRows] = useState(initialData);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [statActive, setStatActive] = useState<CaseStudyStatFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [service, setService] = useState("");
  const [industry, setIndustry] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [listFetchError, setListFetchError] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const skipFirstFetch = useRef(true);

  const listQuery = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", "20");
    p.set("sortBy", sortBy);
    p.set("sortDir", sortDir);
    if (statActive === "draft") p.set("status", "DRAFT");
    if (statActive === "published") p.set("status", "PUBLISHED");
    if (statActive === "archived") p.set("status", "ARCHIVED");
    if (statActive === "featured") {
      p.set("featured", "true");
    }
    if (service.trim()) p.set("service", service.trim());
    if (industry.trim()) p.set("industry", industry.trim());
    return p.toString();
  }, [page, sortBy, sortDir, statActive, service, industry]);

  const refreshStats = useCallback(async () => {
    const res = await fetch("/api/admin/case-studies/stats", {
      credentials: "include",
    });
    if (res.ok) setStats((await res.json()) as Stats);
  }, []);

  const refreshList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/case-studies?${listQuery}`, {
        credentials: "include",
      });
      const j = (await res.json()) as {
        data: CaseStudyAdminRow[];
        total: number;
        page: number;
        error?: string;
      };
      if (!res.ok) {
        const b = mapDataFetchApiError(j.error, res.status);
        setListFetchError({ title: b.title, description: `${b.description}\n\n${b.help}` });
        toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
        return;
      }
      setListFetchError(null);
      setRows(j.data);
      setTotal(j.total);
      setPage(j.page);
    } finally {
      setLoading(false);
    }
  }, [listQuery, toast]);

  useEffect(() => {
    if (skipFirstFetch.current) {
      skipFirstFetch.current = false;
      return;
    }
    void refreshList();
  }, [refreshList]);

  const onDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/case-studies/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        toast("Silinmədi", "error");
        return;
      }
      toast("Silindi", "success");
      await Promise.all([refreshList(), refreshStats()]);
    } finally {
      setBusyId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Case Studies
          </h1>
          <Link
            href={`/${locale}/admin/case-studies/new`}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
          >
            + Yeni case study
          </Link>
        </div>

        <CaseStudyStatCards
          stats={stats}
          active={statActive}
          onChange={(f) => {
            setStatActive(f);
            setPage(1);
          }}
        />

        {listFetchError ? (
          <AdminErrorState
            title={listFetchError.title}
            description={listFetchError.description}
            action={{
              label: "Yenidən cəhd et",
              onClick: () => {
                setListFetchError(null);
                void refreshList();
              },
            }}
          />
        ) : null}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <CaseStudyFilters
            service={service}
            industry={industry}
            onServiceChange={(v) => {
              setService(v);
              setPage(1);
            }}
            onIndustryChange={(v) => {
              setIndustry(v);
              setPage(1);
            }}
          />
          <div className="flex flex-wrap gap-2 text-sm">
            <label className="flex items-center gap-1">
              Sırala
              <select
                className="rounded border border-gray-300 bg-white px-2 py-1 dark:border-gray-600 dark:bg-gray-800"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
              >
                <option value="createdAt">Yaradılma</option>
                <option value="updatedAt">Yenilənmə</option>
                <option value="sortOrder">Sıra</option>
                <option value="publishedAt">Yayıma alınma</option>
              </select>
            </label>
            <select
              className="rounded border border-gray-300 bg-white px-2 py-1 dark:border-gray-600 dark:bg-gray-800"
              value={sortDir}
              onChange={(e) => setSortDir(e.target.value as SortDir)}
            >
              <option value="desc">↓</option>
              <option value="asc">↑</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800"
              />
            ))}
          </div>
        ) : (
          <CaseStudiesTable
            locale={locale}
            rows={rows}
            busyId={busyId}
            onDelete={onDelete}
          />
        )}

        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            Səhifə {page} / {totalPages} — cəmi {total}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40 dark:border-gray-600"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Əvvəl
            </button>
            <button
              type="button"
              className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40 dark:border-gray-600"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Növbəti →
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
