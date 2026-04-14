

"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";
import { useToast } from "@/components/ToastProvider";
import type { LeadAdminDto, LeadStatsDto } from "@/lib/services/contact.service";
import {
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
  mapFormSaveApiError,
} from "@/lib/utils/admin-errors";

import { BulkActionBar } from "@/components/admin/leads/BulkActionBar";
import { ExportButton } from "@/components/admin/leads/ExportButton";
import {
  LeadFilters,
  type LeadFilterState,
} from "@/components/admin/leads/LeadFilters";
import {
  LeadStatCards,
  type StatFilterKey,
} from "@/components/admin/leads/LeadStatCards";
import { LeadSlideOver } from "@/components/admin/leads/LeadSlideOver";
import { LeadsTable } from "@/components/admin/leads/LeadsTable";
import { AdminErrorState } from "@/components/admin/shared/AdminErrorState";
import { TableSkeleton } from "@/components/ui/skeleton";

type SortKey = "createdAt" | "updatedAt" | "name" | "priority";
type SortDir = "asc" | "desc";

function startOfWeekIsoDate(): string {
  const d = new Date();
  const day = d.getUTCDay();
  const diff = day === 0 ? 6 : day - 1;
  const x = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
  );
  x.setUTCDate(x.getUTCDate() - diff);
  return x.toISOString().slice(0, 10);
}

export default function LeadsClient({
  initialStats,
  initialData,
  initialTotal,
  initialPage,
  initialTotalPages,
}: {
  initialStats: LeadStatsDto;
  initialData: LeadAdminDto[];
  initialTotal: number;
  initialPage: number;
  initialTotalPages: number;
}) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const [stats, setStats] = useState(initialStats);
  const [rows, setRows] = useState(initialData);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [statActive, setStatActive] = useState<StatFilterKey>("all");
  const [filters, setFilters] = useState<LeadFilterState>({
    search: "",
    status: "",
    priority: "",
    from: "",
    to: "",
    includeArchived: false,
  });
  const [sortBy, setSortBy] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [slideId, setSlideId] = useState<string | null>(null);
  const [listFetchError, setListFetchError] = useState<{
    title: string;
    description: string;
  } | null>(null);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", "20");
    p.set("sortBy", sortBy);
    p.set("sortDir", sortDir);
    if (filters.search) p.set("search", filters.search);
    if (filters.status) p.set("status", filters.status);
    if (filters.priority) p.set("priority", filters.priority);
    if (filters.from) p.set("from", filters.from);
    if (filters.to) p.set("to", filters.to);
    if (filters.includeArchived) p.set("includeArchived", "true");
    return p.toString();
  }, [page, sortBy, sortDir, filters]);

  const refreshStats = useCallback(async () => {
    const res = await fetch("/api/admin/leads/stats", { credentials: "include" });
    if (res.ok) {
      setStats((await res.json()) as LeadStatsDto);
    }
  }, []);

  const refreshList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/leads?${queryString}`, {
        credentials: "include",
      });
      const j = (await res.json()) as {
        data: LeadAdminDto[];
        total: number;
        page: number;
        totalPages: number;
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
      setTotalPages(j.totalPages);
      setSelected(new Set());
    } finally {
      setLoading(false);
    }
  }, [queryString, toast, locale]);

  const skipFirstFetch = useRef(true);
  useEffect(() => {
    if (skipFirstFetch.current) {
      skipFirstFetch.current = false;
      return;
    }
    void refreshList();
  }, [refreshList]);

  const onSort = (k: SortKey) => {
    setPage(1);
    if (sortBy === k) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(k);
      setSortDir("desc");
    }
  };

  const onStatPick = (k: StatFilterKey) => {
    setStatActive(k);
    setPage(1);
    if (k === "all") {
      setFilters((f) => ({
        ...f,
        status: "",
        from: "",
        to: "",
      }));
    } else if (k === "new") {
      setFilters((f) => ({ ...f, status: "NEW", from: "", to: "" }));
    } else if (k === "replied") {
      setFilters((f) => ({ ...f, status: "REPLIED", from: "", to: "" }));
    } else if (k === "week") {
      setFilters((f) => ({
        ...f,
        status: "",
        from: startOfWeekIsoDate(),
        to: new Date().toISOString().slice(0, 10),
      }));
    }
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const toggleAll = (checked: boolean) => {
    if (!checked) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(rows.map((r) => r.id)));
  };

  const bulk = async (action: "archive" | "delete" | "markRead") => {
    if (selected.size === 0) return;
    const res = await fetch("/api/admin/leads/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ids: Array.from(selected), action }),
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      const b = mapFormSaveApiError(j.error ?? "Server error", { httpStatus: res.status });
      toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
      return;
    }
    toast(
      action === "delete"
        ? "Selected leads deleted"
        : action === "archive"
          ? "Archived"
          : "Marked as read",
      "success",
    );
    await refreshList();
    await refreshStats();
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Leads / CRM
          </h1>
          <div className="flex gap-2">
            <ExportButton queryString={queryString} />
          </div>
        </div>

        <LeadStatCards
          stats={stats}
          active={statActive}
          onPick={(k) => onStatPick(k)}
        />

        <LeadFilters
          value={filters}
          onChange={(f) => {
            setPage(1);
            setFilters(f);
          }}
        />

        <BulkActionBar
          count={selected.size}
          onArchive={() => bulk("archive")}
          onMarkRead={() => bulk("markRead")}
          onDelete={() => bulk("delete")}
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

        {loading ? <TableSkeleton rows={8} cols={6} /> : null}

        <LeadsTable
          rows={rows}
          selected={selected}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={onSort}
          onToggle={toggle}
          onToggleAll={toggleAll}
          onOpen={(id) => setSlideId(id)}
        />

        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
          <span>
            Page {page} / {totalPages} — {total} total
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40 dark:border-gray-600"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40 dark:border-gray-600"
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <LeadSlideOver
        leadId={slideId}
        onClose={() => setSlideId(null)}
        onChanged={() => {
          void refreshList();
          void refreshStats();
        }}
      />
    </AdminLayout>
  );
}
