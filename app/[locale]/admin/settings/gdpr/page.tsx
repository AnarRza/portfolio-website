/**
 * @file page.tsx — /admin/settings/gdpr
 * @description GDPR admin hub: banner config, policy editors, consent stats + logs.
 *
 * WHY: Centralizes legal/compliance tooling away from generic brand settings.
 * HOW: Tabbed client UI calling `/api/admin/gdpr*` routes with cookies + toast feedback.
 * ALTERNATIVES: Separate routes per tab (rejected: user spec requests single hub).
 *
 * @dependencies @/components/layout/AdminLayout, admin/gdpr/*
 * @sideEffects fetch (reads/writes) against admin APIs
 */

"use client";

import { useCallback, useEffect, useState } from "react";

import type { GdprConfig } from "@prisma/client";

import ConsentLogTable from "@/components/admin/gdpr/ConsentLogTable";
import ConsentStatCards from "@/components/admin/gdpr/ConsentStatCards";
import GdprConfigForm from "@/components/admin/gdpr/GdprConfigForm";
import PolicyEditor from "@/components/admin/gdpr/PolicyEditor";
import AdminLayout from "@/components/layout/AdminLayout";
import type { ConsentStatsDto } from "@/lib/services/gdpr.service";

const TABS = [
  { key: "banner", label: "Banner ayarları" },
  { key: "cookie", label: "Cookie siyasəti" },
  { key: "privacy", label: "Məxfilik siyasəti" },
  { key: "stats", label: "Statistika" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export default function AdminGdprSettingsPage() {
  const [tab, setTab] = useState<TabKey>("banner");
  const [row, setRow] = useState<GdprConfig | null>(null);
  const [rowLoading, setRowLoading] = useState(true);
  const [stats, setStats] = useState<ConsentStatsDto | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [logRefresh, setLogRefresh] = useState(0);

  const loadRow = useCallback(async () => {
    setRowLoading(true);
    try {
      const res = await fetch("/api/admin/gdpr", { credentials: "include" });
      if (!res.ok) throw new Error("fail");
      setRow((await res.json()) as GdprConfig);
    } catch {
      setRow(null);
    } finally {
      setRowLoading(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await fetch("/api/admin/gdpr/stats", { credentials: "include" });
      if (!res.ok) throw new Error("fail");
      setStats((await res.json()) as ConsentStatsDto);
    } catch {
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRow();
  }, [loadRow]);

  useEffect(() => {
    if (tab !== "stats") return;
    void loadStats();
  }, [loadStats, tab]);

  const bumpLogs = useCallback(() => {
    setLogRefresh((n) => n + 1);
    void loadStats();
  }, [loadStats]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">GDPR</h1>

        <div className="flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-700">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-sm font-medium ${
                tab === t.key
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "banner" ? (
          <GdprConfigForm
            onSaved={() => {
              void loadRow();
            }}
          />
        ) : null}

        {tab === "cookie" ? (
          rowLoading || !row ? (
            <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : (
            <PolicyEditor
              key={`cookie-${row.updatedAt.toString()}`}
              policy="cookie"
              initialAz={row.cookiePolicyAz ?? "<p></p>"}
              initialEn={row.cookiePolicyEn ?? ""}
              initialRu={row.cookiePolicyRu ?? ""}
              onSaved={() => {
                void loadRow();
                bumpLogs();
              }}
            />
          )
        ) : null}

        {tab === "privacy" ? (
          rowLoading || !row ? (
            <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : (
            <PolicyEditor
              key={`privacy-${row.updatedAt.toString()}`}
              policy="privacy"
              initialAz={row.privacyPolicyAz ?? "<p></p>"}
              initialEn={row.privacyPolicyEn ?? ""}
              initialRu={row.privacyPolicyRu ?? ""}
              onSaved={() => {
                void loadRow();
                bumpLogs();
              }}
            />
          )
        ) : null}

        {tab === "stats" ? (
          <div className="space-y-8">
            <ConsentStatCards stats={stats} loading={statsLoading} />
            <ConsentLogTable refreshKey={logRefresh} />
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
