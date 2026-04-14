

"use client";

import { Reorder } from "framer-motion";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";
import { AdminErrorState } from "@/components/admin/shared/AdminErrorState";
import { TestimonialForm } from "@/components/admin/testimonials/TestimonialForm";
import { TestimonialFilters } from "@/components/admin/testimonials/TestimonialFilters";
import {
  TestimonialStatCards,
  type TestimonialStatFilter,
} from "@/components/admin/testimonials/TestimonialStatCards";
import { TestimonialsTable } from "@/components/admin/testimonials/TestimonialsTable";
import { useToast } from "@/components/ToastProvider";
import type { TestimonialAdminRow } from "@/lib/services/testimonial.service";
import {
  adminErrorToastPayload,
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
  mapFormSaveApiError,
} from "@/lib/utils/admin-errors";

type SortKey = "createdAt" | "rating" | "status" | "sortOrder";
type SortDir = "asc" | "desc";

type Stats = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  featured: number;
};

export default function TestimonialsClient({
  initialStats,
  initialData,
  initialTotal,
  initialPage,
}: {
  initialStats: Stats;
  initialData: TestimonialAdminRow[];
  initialTotal: number;
  initialPage: number;
}) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const [stats, setStats] = useState(initialStats);
  const [rows, setRows] = useState(initialData);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [statActive, setStatActive] = useState<TestimonialStatFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [formOpen, setFormOpen] = useState(false);
  const [formInitial, setFormInitial] = useState<TestimonialAdminRow | null>(
    null,
  );
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [approvedOrder, setApprovedOrder] = useState<TestimonialAdminRow[]>(
    [],
  );
  const [displayMode, setDisplayMode] = useState<"grid" | "carousel">(
    "carousel",
  );
  const [extraStatus, setExtraStatus] = useState<
    "" | "PENDING" | "APPROVED" | "REJECTED"
  >("");
  const [extraFeatured, setExtraFeatured] = useState<"" | "true" | "false">("");
  const [listFetchError, setListFetchError] = useState<{
    title: string;
    description: string;
  } | null>(null);

  const listQuery = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", "20");
    p.set("sortBy", sortBy);
    p.set("sortDir", sortDir);
    if (statActive === "pending") p.set("status", "PENDING");
    if (statActive === "approved") p.set("status", "APPROVED");
    if (statActive === "featured") {
      p.set("status", "APPROVED");
      p.set("featured", "true");
    }
    if (statActive === "all") {
      if (extraStatus) p.set("status", extraStatus);
      if (extraFeatured) p.set("featured", extraFeatured);
    }
    return p.toString();
  }, [page, sortBy, sortDir, statActive, extraStatus, extraFeatured]);

  const refreshStats = useCallback(async () => {
    const res = await fetch("/api/admin/testimonials/stats", {
      credentials: "include",
    });
    if (res.ok) setStats((await res.json()) as Stats);
  }, []);

  const refreshList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/testimonials?${listQuery}`, {
        credentials: "include",
      });
      const j = (await res.json()) as {
        data: TestimonialAdminRow[];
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
  }, [listQuery, toast, locale]);

  const loadApprovedReorder = useCallback(async () => {
    const p = new URLSearchParams({
      status: "APPROVED",
      limit: "200",
      sortBy: "sortOrder",
      sortDir: "asc",
    });
    const res = await fetch(`/api/admin/testimonials?${p}`, {
      credentials: "include",
    });
    if (!res.ok) return;
    const j = (await res.json()) as { data: TestimonialAdminRow[] };
    setApprovedOrder(j.data);
  }, []);

  const loadPublicMeta = useCallback(async () => {
    const res = await fetch("/api/testimonials");
    if (!res.ok) return;
    const j = (await res.json()) as { displayMode?: string };
    if (j.displayMode === "grid" || j.displayMode === "carousel") {
      setDisplayMode(j.displayMode);
    }
  }, []);

  useEffect(() => {
    void refreshList();
  }, [refreshList]);

  useEffect(() => {
    void loadApprovedReorder();
  }, [loadApprovedReorder, rows.length, stats.approved]);

  useEffect(() => {
    void loadPublicMeta();
  }, [loadPublicMeta]);

  const onPickStat = (k: TestimonialStatFilter) => {
    setStatActive(k);
    setPage(1);
    if (k !== "all") {
      setExtraStatus("");
      setExtraFeatured("");
    }
  };

  const onSort = (k: SortKey) => {
    if (sortBy === k) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(k);
      setSortDir(k === "rating" ? "desc" : "desc");
    }
  };

  const emptyLabel = useMemo(() => {
    if (statActive === "pending") return "Gözləyən rəy yoxdur";
    return "Hələ heç bir rəy yoxdur";
  }, [statActive]);

  const patchAction = async (
    id: string,
    body: Record<string, unknown>,
    okMsg: string,
  ) => {
    setRowBusyId(id);
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        toast(
          adminErrorToastPayloadWithSession(
            mapFormSaveApiError(j.error ?? "Xəta", { httpStatus: res.status }),
            { httpStatus: res.status, locale },
          ),
          "error",
        );
        return;
      }
      toast(okMsg, "success");
      await refreshStats();
      await refreshList();
      await loadApprovedReorder();
    } finally {
      setRowBusyId(null);
    }
  };

  const onApprove = (id: string) =>
    patchAction(id, { action: "approve" }, "Rəy təsdiqləndi");
  const onReject = (id: string) =>
    patchAction(id, { action: "reject" }, "Rəy rədd edildi");
  const onToggleFeatured = (id: string) =>
    patchAction(id, { action: "toggleFeatured" }, "Featured yeniləndi");

  const onEdit = (row: TestimonialAdminRow) => {
    setFormInitial(row);
    setFormOpen(true);
  };

  const onDelete = async (id: string) => {
    if (!confirm("Bu rəyi silmək istədiyinizə əminsiniz?")) return;
    setRowBusyId(id);
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        toast("Silinmədi", "error");
        return;
      }
      toast("Silindi", "success");
      await refreshStats();
      await refreshList();
      await loadApprovedReorder();
    } finally {
      setRowBusyId(null);
    }
  };

  const saveReorder = async () => {
    const ids = approvedOrder.map((r) => r.id);
    const res = await fetch("/api/admin/testimonials/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) {
      const j = (await res.json()) as { error?: string };
      toast(j.error ?? "Sıra saxlanılmadı", "error");
      return;
    }
    toast("Sıra yeniləndi", "success");
    await refreshList();
    await loadApprovedReorder();
  };

  const saveDisplayMode = async (mode: "grid" | "carousel") => {
    const res = await fetch("/api/admin/testimonials/meta", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ displayMode: mode }),
    });
    if (!res.ok) {
      toast("Meta saxlanılmadı", "error");
      return;
    }
    setDisplayMode(mode);
    toast("Göstərmə rejimi yeniləndi", "success");
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Rəylər (Testimonials)
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ümumi: {total} · Səhifə {page}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
              onClick={() => {
                setFormInitial(null);
                setFormOpen(true);
              }}
            >
              + Manual rəy
            </button>
          </div>
        </header>

        <TestimonialStatCards
          total={stats.total}
          pending={stats.pending}
          approved={stats.approved}
          featured={stats.featured}
          active={statActive}
          onPick={onPickStat}
        />

        {statActive === "all" ? (
          <TestimonialFilters
            status={extraStatus}
            featured={extraFeatured}
            onStatus={(v) => {
              setExtraStatus(v);
              setPage(1);
            }}
            onFeatured={(v) => {
              setExtraFeatured(v);
              setPage(1);
            }}
          />
        ) : null}

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Ana səhifə göstərmə:
          </span>
          <select
            value={displayMode}
            onChange={(e) => {
              const v = e.target.value === "grid" ? "grid" : "carousel";
              void saveDisplayMode(v);
            }}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          >
            <option value="carousel">Carousel</option>
            <option value="grid">Grid (masonry)</option>
          </select>
        </div>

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

        <TestimonialsTable
          rows={rows}
          loading={loading}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={onSort}
          rowBusyId={rowBusyId}
          onApprove={onApprove}
          onReject={onReject}
          onToggleFeatured={onToggleFeatured}
          onEdit={onEdit}
          onDelete={onDelete}
          emptyLabel={emptyLabel}
        />

        <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
            Təsdiqlənmiş sıra (sürüklə)
          </h2>
          <p className="mb-3 text-xs text-gray-500">
            Yalnız APPROVED rəylərin `sortOrder` dəyəri yenilənir. Dəyişəndən sonra
            &quot;Sıranı saxla&quot; basın.
          </p>
          <Reorder.Group
            axis="y"
            values={approvedOrder}
            onReorder={setApprovedOrder}
            className="space-y-2"
          >
            {approvedOrder.map((item) => (
              <Reorder.Item
                key={item.id}
                value={item}
                className="flex cursor-grab items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 active:cursor-grabbing dark:border-gray-600 dark:bg-gray-900/60"
              >
                <span className="text-gray-400" aria-hidden>
                  ⋮⋮
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-gray-900 dark:text-white">
                    {item.nameAz}
                  </div>
                  <div className="truncate text-xs text-gray-500">
                    order #{item.sortOrder}
                  </div>
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>
          <button
            type="button"
            className="mt-3 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white dark:bg-gray-100 dark:text-gray-900"
            onClick={() => void saveReorder()}
          >
            Sıranı saxla
          </button>
        </section>
      </div>

      <TestimonialForm
        open={formOpen}
        initial={formInitial}
        onClose={() => {
          setFormOpen(false);
          setFormInitial(null);
        }}
        onSaved={async () => {
          await refreshStats();
          await refreshList();
          await loadApprovedReorder();
          toast("Saxlanıldı", "success");
        }}
      />
    </AdminLayout>
  );
}
