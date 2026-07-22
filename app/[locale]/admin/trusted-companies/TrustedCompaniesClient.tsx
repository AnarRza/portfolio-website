

"use client";

import { Reorder } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { TrustedCompanyForm } from "@/components/admin/trusted-companies/TrustedCompanyForm";
import { TrustedSectionSettingsForm } from "@/components/admin/trusted-companies/TrustedSectionSettingsForm";
import { useToast } from "@/components/ToastProvider";
import type {
  TrustedCompanyDto,
  TrustedSectionSettingsDto,
} from "@/lib/services/trusted-company.service";

type Tab = "list" | "settings";

export default function TrustedCompaniesClient({
  initialCompanies,
  initialSettings,
}: {
  initialCompanies: TrustedCompanyDto[];
  initialSettings: TrustedSectionSettingsDto;
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("list");
  const [rows, setRows] = useState(initialCompanies);
  const [settings, setSettings] = useState(initialSettings);
  const [formOpen, setFormOpen] = useState(false);
  const [formInitial, setFormInitial] = useState<TrustedCompanyDto | null>(null);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TrustedCompanyDto | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const reorderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshList = useCallback(async () => {
    const res = await fetch("/api/admin/trusted-companies", {
      credentials: "include",
    });
    if (!res.ok) return;
    const j = (await res.json()) as { data: TrustedCompanyDto[] };
    setRows(j.data);
  }, []);

  const onEdit = (row: TrustedCompanyDto) => {
    setFormInitial(row);
    setFormOpen(true);
  };

  const onToggleActive = async (row: TrustedCompanyDto) => {
    setRowBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/trusted-companies/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: !row.isActive }),
      });
      if (!res.ok) {
        toast("Yenilənmədi", "error");
        return;
      }
      await refreshList();
      toast(row.isActive ? "Deaktiv edildi" : "Aktiv edildi", "success");
    } finally {
      setRowBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/trusted-companies/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        toast("Silinmədi", "error");
        return;
      }
      toast("Silindi", "success");
      setDeleteTarget(null);
      await refreshList();
    } finally {
      setDeleteBusy(false);
    }
  };

  const persistOrder = useCallback(async (ordered: TrustedCompanyDto[]) => {
    const ids = ordered.map((r) => r.id);
    const res = await fetch("/api/admin/trusted-companies/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) {
      toast("Sıra saxlanılmadı", "error");
      return;
    }
    toast("Sıra yeniləndi", "success");
  }, [toast]);

  // Optimistic UI: local order updates instantly on drag; the API call is
  // debounced so a fast multi-step drag doesn't fire a request per frame.
  const onReorder = (ordered: TrustedCompanyDto[]) => {
    setRows(ordered);
    if (reorderTimer.current) clearTimeout(reorderTimer.current);
    reorderTimer.current = setTimeout(() => {
      void persistOrder(ordered);
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (reorderTimer.current) clearTimeout(reorderTimer.current);
    };
  }, []);

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Etibar edən şirkətlər
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ümumi: {rows.length}
            </p>
          </div>
          {tab === "list" ? (
            <button
              type="button"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
              onClick={() => {
                setFormInitial(null);
                setFormOpen(true);
              }}
            >
              + Yeni şirkət
            </button>
          ) : null}
        </header>

        <div className="flex gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-900/60">
          <button
            type="button"
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              tab === "list"
                ? "bg-white text-primary shadow-sm dark:bg-gray-800"
                : "text-gray-600 hover:bg-white/60 dark:text-gray-300"
            }`}
            onClick={() => setTab("list")}
          >
            Şirkətlər
          </button>
          <button
            type="button"
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              tab === "settings"
                ? "bg-white text-primary shadow-sm dark:bg-gray-800"
                : "text-gray-600 hover:bg-white/60 dark:text-gray-300"
            }`}
            onClick={() => setTab("settings")}
          >
            Bölmə ayarları
          </button>
        </div>

        {tab === "list" ? (
          rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-600">
              <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
                Hələ heç bir şirkət əlavə edilməyib
              </p>
              <p className="mt-1 text-sm text-gray-500">
                &quot;+ Yeni şirkət&quot; ilə ilk loqonu əlavə edin.
              </p>
            </div>
          ) : (
            <Reorder.Group
              axis="y"
              values={rows}
              onReorder={onReorder}
              className="space-y-2"
            >
              {rows.map((row) => {
                const busy = rowBusyId === row.id;
                return (
                  <Reorder.Item
                    key={row.id}
                    value={row}
                    className="flex cursor-grab items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm active:cursor-grabbing dark:border-gray-700 dark:bg-gray-800"
                  >
                    <span className="text-gray-400" aria-hidden>
                      ⋮⋮
                    </span>
                    <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg bg-gray-50 p-1 ring-1 ring-gray-200 dark:bg-gray-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={row.logoLight}
                        alt=""
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-gray-900 dark:text-white">
                        {row.nameAz}
                      </div>
                      <div className="truncate text-xs text-gray-500">
                        {row.websiteUrl ?? "—"}
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={row.isActive}
                        disabled={busy}
                        onChange={() => void onToggleActive(row)}
                      />
                      Aktiv
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      className="rounded border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
                      onClick={() => onEdit(row)}
                    >
                      Redaktə
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      className="rounded border border-red-300 px-2 py-1 text-xs text-red-700 dark:border-red-800 dark:text-red-300"
                      onClick={() => setDeleteTarget(row)}
                    >
                      Sil
                    </button>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>
          )
        ) : (
          <TrustedSectionSettingsForm
            initialSettings={settings}
            companies={rows}
            onSaved={setSettings}
          />
        )}
      </div>

      <TrustedCompanyForm
        open={formOpen}
        initial={formInitial}
        onClose={() => {
          setFormOpen(false);
          setFormInitial(null);
        }}
        onSaved={async () => {
          await refreshList();
          toast("Saxlanıldı", "success");
        }}
      />

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Şirkəti sil"
        description={
          deleteTarget
            ? `"${deleteTarget.nameAz}" ana səhifədən həmişəlik silinəcək.`
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Ləğv
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={deleteBusy}
              onClick={() => void confirmDelete()}
            >
              {deleteBusy ? "Silinir…" : "Bəli, sil"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-subtle">Bu əməliyyat geri qaytarıla bilməz.</p>
      </Modal>
    </AdminLayout>
  );
}
