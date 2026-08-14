

"use client";

import { useCallback, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";
import SortableList from "@/components/admin/shared/SortableList";
import { ProcessStepForm } from "@/components/admin/process/ProcessStepForm";
import { ProcessSettingsForm } from "@/components/admin/process/ProcessSettingsForm";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ToastProvider";
import { FallbackIcon, serviceIcons, type ServiceIconKey } from "@/lib/icons/service-icons";
import type {
  ProcessSectionSettingsDto,
  ProcessStepDto,
} from "@/lib/services/process.service";

type Tab = "steps" | "settings";

function StepIconPreview({ iconKey }: { iconKey: string }) {
  const Icon =
    iconKey in serviceIcons ? serviceIcons[iconKey as ServiceIconKey] : FallbackIcon;
  return <Icon className="size-5 text-[var(--color-accent)]" strokeWidth={1.75} />;
}

export default function ProcessClient({
  initialSteps,
  initialSettings,
}: {
  initialSteps: ProcessStepDto[];
  initialSettings: ProcessSectionSettingsDto;
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("steps");
  const [rows, setRows] = useState(initialSteps);
  const [settings, setSettings] = useState(initialSettings);
  const [formOpen, setFormOpen] = useState(false);
  const [formInitial, setFormInitial] = useState<ProcessStepDto | null>(null);
  const [rowBusyId, setRowBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProcessStepDto | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const refreshList = useCallback(async () => {
    const res = await fetch("/api/admin/process", { credentials: "include" });
    if (!res.ok) return;
    const j = (await res.json()) as { data: ProcessStepDto[] };
    setRows(j.data);
  }, []);

  const onEdit = (row: ProcessStepDto) => {
    setFormInitial(row);
    setFormOpen(true);
  };

  const onToggleActive = async (row: ProcessStepDto) => {
    setRowBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/process/${row.id}`, {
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
      const res = await fetch(`/api/admin/process/${deleteTarget.id}`, {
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

  const persistOrder = async (ordered: ProcessStepDto[]) => {
    const ids = ordered.map((r) => r.id);
    const res = await fetch("/api/admin/process/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) {
      toast("Sıra saxlanılmadı", "error");
      await refreshList();
      return;
    }
    await refreshList();
    toast("Sıra yeniləndi", "success");
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Proses / Necə işləyirəm?
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Addımlar: {rows.length}</p>
          </div>
          {tab === "steps" ? (
            <button
              type="button"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
              onClick={() => {
                setFormInitial(null);
                setFormOpen(true);
              }}
            >
              + Yeni addım
            </button>
          ) : null}
        </header>

        <div className="flex gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-900/60">
          <button
            type="button"
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              tab === "steps"
                ? "bg-white text-primary shadow-sm dark:bg-gray-800"
                : "text-gray-600 hover:bg-white/60 dark:text-gray-300"
            }`}
            onClick={() => setTab("steps")}
          >
            Addımlar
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

        {tab === "steps" ? (
          rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-600">
              <p className="text-lg font-medium text-gray-700 dark:text-gray-200">
                Hələ heç bir addım əlavə edilməyib
              </p>
              <p className="mt-1 text-sm text-gray-500">
                &quot;+ Yeni addım&quot; ilə ilk addımı əlavə edin.
              </p>
            </div>
          ) : (
            <SortableList
              items={rows}
              onChange={(ordered) => {
                setRows(ordered);
                void persistOrder(ordered);
              }}
              createItem={() => rows[rows.length - 1]}
              disableAdd
              hideRemove
              keyExtractor={(row) => row.id}
              renderItem={(row) => {
                const busy = rowBusyId === row.id;
                return (
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)]/10 text-xs font-bold text-[var(--color-accent)]">
                      {String(row.number).padStart(2, "0")}
                    </span>
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gray-50 ring-1 ring-gray-200 dark:bg-gray-900">
                      <StepIconPreview iconKey={row.iconKey} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium text-gray-900 dark:text-white">
                        {row.titleAz}
                      </div>
                      <div className="truncate text-xs text-gray-500">{row.descriptionAz}</div>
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
                  </div>
                );
              }}
            />
          )
        ) : (
          <ProcessSettingsForm
            initialSettings={settings}
            steps={rows}
            onSaved={setSettings}
          />
        )}
      </div>

      <ProcessStepForm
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
        title="Addımı sil"
        description={
          deleteTarget ? `"${deleteTarget.titleAz}" həmişəlik silinəcək.` : undefined
        }
        footer={
          <>
            <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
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
