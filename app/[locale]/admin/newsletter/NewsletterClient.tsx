"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import AdminLayout from "@/components/layout/AdminLayout";
import { CampaignForm } from "@/components/admin/newsletter/CampaignForm";
import { CampaignsTable } from "@/components/admin/newsletter/CampaignsTable";
import { ExportButton } from "@/components/admin/newsletter/ExportButton";
import { ImportModal } from "@/components/admin/newsletter/ImportModal";
import { SendProgress } from "@/components/admin/newsletter/SendProgress";
import { SubscriberBulkBar } from "@/components/admin/newsletter/SubscriberBulkBar";
import { SubscriberFilters } from "@/components/admin/newsletter/SubscriberFilters";
import type { SubscriberFilterState } from "@/components/admin/newsletter/SubscriberFilters";
import { SubscriberStatCards } from "@/components/admin/newsletter/SubscriberStatCards";
import { SubscribersTable } from "@/components/admin/newsletter/SubscribersTable";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/button";
import type { CampaignAdminRow, SubscriberAdminRow } from "@/lib/services/newsletter.service";

type Tab = "subscribers" | "campaigns";

type Stats = {
  total: number;
  active: number;
  pending: number;
  unsubscribed: number;
  bounced: number;
  thisMonth: number;
};

export default function NewsletterClient({
  initialStats,
  initialSubscribers,
  initialSubTotal,
  initialCampaigns,
  initialCampTotal,
  initialTab,
}: {
  initialStats: Stats;
  initialSubscribers: SubscriberAdminRow[];
  initialSubTotal: number;
  initialCampaigns: CampaignAdminRow[];
  initialCampTotal: number;
  initialTab: Tab;
}) {
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<Tab>(initialTab);
  const [stats, setStats] = useState(initialStats);
  const [subRows, setSubRows] = useState(initialSubscribers);
  const [subTotal, setSubTotal] = useState(initialSubTotal);
  const [campRows, setCampRows] = useState(initialCampaigns);
  const [campTotal, setCampTotal] = useState(initialCampTotal);
  const [loadingSub, setLoadingSub] = useState(false);
  const [loadingCamp, setLoadingCamp] = useState(false);
  const [filters, setFilters] = useState<SubscriberFilterState>({
    search: "",
    status: "",
    from: "",
    to: "",
  });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [importOpen, setImportOpen] = useState(false);
  const [editCampaignId, setEditCampaignId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [sendCampaignId, setSendCampaignId] = useState<string | null>(null);

  const syncTabUrl = useCallback(
    (t: Tab) => {
      const p = new URLSearchParams(searchParams.toString());
      p.set("tab", t);
      router.replace(`${pathname}?${p.toString()}`);
    },
    [pathname, router, searchParams],
  );

  const refreshStats = useCallback(async () => {
    const res = await fetch("/api/admin/newsletter/subscribers/stats", { credentials: "include" });
    if (!res.ok) return;
    setStats((await res.json()) as Stats);
  }, []);

  const fetchSubs = useCallback(async () => {
    setLoadingSub(true);
    try {
      const p = new URLSearchParams();
      p.set("page", "1");
      p.set("limit", "20");
      if (filters.search) p.set("search", filters.search);
      if (filters.status) p.set("status", filters.status);
      if (filters.from) p.set("from", filters.from);
      if (filters.to) p.set("to", filters.to);
      const res = await fetch(`/api/admin/newsletter/subscribers?${p}`, { credentials: "include" });
      const j = (await res.json()) as {
        data?: SubscriberAdminRow[];
        total?: number;
      };
      if (res.ok) {
        setSubRows(j.data ?? []);
        setSubTotal(j.total ?? 0);
      }
    } finally {
      setLoadingSub(false);
    }
  }, [filters]);

  const fetchCamps = useCallback(async () => {
    setLoadingCamp(true);
    try {
      const res = await fetch("/api/admin/newsletter/campaigns?page=1&limit=20", {
        credentials: "include",
      });
      const j = (await res.json()) as { data?: CampaignAdminRow[]; total?: number };
      if (res.ok) {
        setCampRows(j.data ?? []);
        setCampTotal(j.total ?? 0);
      }
    } finally {
      setLoadingCamp(false);
    }
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [pathname, refreshStats]);

  const toggleTab = (t: Tab) => {
    setTab(t);
    syncTabUrl(t);
  };

  const onToggle = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const onToggleAll = (ids: string[]) => {
    setSelected((prev) => {
      const all = ids.every((id) => prev.has(id));
      const n = new Set(prev);
      if (all) ids.forEach((id) => n.delete(id));
      else ids.forEach((id) => n.add(id));
      return n;
    });
  };

  const bulk = async (action: "unsubscribe" | "delete") => {
    if (selected.size === 0) return;
    if (action === "delete" && !confirm(`${selected.size} abunəçi silinsin?`)) return;
    const res = await fetch("/api/admin/newsletter/subscribers/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ids: [...selected], action }),
    });
    if (!res.ok) {
      toast("Bulk əməliyyat alınmadı", "error");
      return;
    }
    toast("Tamamlandı", "success");
    setSelected(new Set());
    void fetchSubs();
    void refreshStats();
  };

  const deleteSub = async (id: string) => {
    const res = await fetch(`/api/admin/newsletter/subscribers/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) toast("Silinmədi", "error");
    else {
      toast("Silindi", "success");
      void fetchSubs();
      void refreshStats();
    }
  };

  const patchStatus = async (id: string, status: SubscriberAdminRow["status"]) => {
    const res = await fetch(`/api/admin/newsletter/subscribers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    if (!res.ok) toast("Yenilənmədi", "error");
    else {
      toast("Yeniləndi", "success");
      void fetchSubs();
      void refreshStats();
    }
  };

  const createCampaign = async () => {
    const res = await fetch("/api/admin/newsletter/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        subjectAz: "Yeni kampaniya",
        contentAz: "<p></p>",
      }),
    });
    const j = (await res.json().catch(() => ({}))) as { data?: { id: string }; error?: string };
    if (!res.ok) {
      toast(j.error ?? "Yaradılmadı", "error");
      return;
    }
    const id = j.data?.id;
    if (!id) return;
    setEditCampaignId(id);
    setFormOpen(true);
    void fetchCamps();
  };

  const deleteCamp = async (id: string) => {
    const res = await fetch(`/api/admin/newsletter/campaigns/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      toast(j.error ?? "Silinmədi", "error");
      return;
    }
    toast("Silindi", "success");
    void fetchCamps();
  };

  const duplicateCamp = async (id: string) => {
    const res = await fetch(`/api/admin/newsletter/campaigns/${id}/duplicate`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      toast("Kopyalanmadı", "error");
      return;
    }
    toast("Kopyalandı", "success");
    void fetchCamps();
  };

  const subscriberTab = (
    <div className="space-y-4">
      <SubscriberStatCards stats={stats} />
      <div className="flex flex-wrap items-center gap-2">
        <ExportButton filters={filters} />
        <Button type="button" variant="secondary" onClick={() => setImportOpen(true)}>
          CSV import
        </Button>
      </div>
      <SubscriberFilters
        value={filters}
        onChange={setFilters}
        onApply={() => void fetchSubs()}
      />
      <SubscriberBulkBar
        count={selected.size}
        onUnsubscribe={() => void bulk("unsubscribe")}
        onDelete={() => void bulk("delete")}
      />
      <SubscribersTable
        rows={subRows}
        loading={loadingSub}
        selected={selected}
        onToggle={onToggle}
        onToggleAll={onToggleAll}
        onDelete={deleteSub}
        onStatus={patchStatus}
      />
      <p className="text-xs text-gray-500">Ümumi siyahı: {subTotal}</p>
    </div>
  );

  const campaignsTab = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="primary" onClick={() => void createCampaign()}>
          Yeni kampaniya
        </Button>
        <p className="text-xs text-gray-500">Ümumi: {campTotal}</p>
      </div>
      <CampaignsTable
        rows={campRows}
        loading={loadingCamp}
        onEdit={(id) => {
          setEditCampaignId(id);
          setFormOpen(true);
        }}
        onDuplicate={(id) => void duplicateCamp(id)}
        onDelete={(id) => void deleteCamp(id)}
        onSend={(id) => {
          setSendCampaignId(id);
          setSendOpen(true);
        }}
      />
    </div>
  );

  return (
    <AdminLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Newsletter</h1>
        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
          <button
            type="button"
            className={`px-4 py-2 text-sm font-semibold ${
              tab === "subscribers"
                ? "border-b-2 border-primary text-primary"
                : "text-gray-500"
            }`}
            onClick={() => toggleTab("subscribers")}
          >
            Abunəçilər ({stats.total})
          </button>
          <button
            type="button"
            className={`px-4 py-2 text-sm font-semibold ${
              tab === "campaigns"
                ? "border-b-2 border-primary text-primary"
                : "text-gray-500"
            }`}
            onClick={() => toggleTab("campaigns")}
          >
            Kampaniyalar ({campTotal})
          </button>
        </div>
        {tab === "subscribers" ? subscriberTab : campaignsTab}
      </div>
      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={() => {
          void fetchSubs();
          void refreshStats();
        }}
      />
      <CampaignForm
        open={formOpen}
        campaignId={editCampaignId}
        onClose={() => {
          setFormOpen(false);
          setEditCampaignId(null);
        }}
        onUpdated={() => void fetchCamps()}
        onRequestSend={(id) => {
          setFormOpen(false);
          setSendCampaignId(id);
          setSendOpen(true);
        }}
      />
      <SendProgress
        open={sendOpen}
        campaignId={sendCampaignId}
        onClose={() => {
          setSendOpen(false);
          setSendCampaignId(null);
        }}
        onComplete={() => {
          void fetchCamps();
          void refreshStats();
        }}
      />
    </AdminLayout>
  );
}
