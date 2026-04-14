"use client";

import { useEffect, useState } from "react";

import ChangeSummary from "@/components/admin/shared/ChangeSummary";
import PreviewFrame, {
  type PreviewDeviceKey,
  PREVIEW_DEVICE_WIDTH,
} from "@/components/admin/shared/PreviewFrame";

export type PreviewLayoutProps = {
  children: React.ReactNode;
  previewUrl: string;
  previewData?: unknown;
  baselineData?: unknown;
  onSave: () => void | Promise<void>;
  onDiscard: () => void;
  isDirty: boolean;
  section: string;
  isSyncing: boolean;
  saving?: boolean;
  canSave?: boolean;
};

export default function PreviewLayout({
  children,
  previewUrl,
  previewData,
  baselineData,
  onSave,
  onDiscard,
  isDirty,
  section,
  isSyncing,
  saving = false,
  canSave = true,
}: PreviewLayoutProps) {
  const [device, setDevice] = useState<PreviewDeviceKey>("desktop");
  const [scrollSync, setScrollSync] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [wideForm, setWideForm] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('[contenteditable="true"]')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (canSave) void onSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPreviewOpen((v) => !v);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        onDiscard();
      }
      if (e.key === "Escape") {
        setPreviewOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSave, onDiscard, onSave]);

  const deviceRows: { key: PreviewDeviceKey; icon: string; label: string }[] = [
    { key: "mobile", icon: "📱", label: "Mobil" },
    { key: "tablet", icon: "📟", label: "Planşet" },
    { key: "desktop", icon: "💻", label: "Desktop" },
    { key: "wide", icon: "🖥", label: "Geniş" },
  ];

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div
        className={`flex min-h-0 min-w-0 flex-col transition-[flex-basis] duration-200 ${
          wideForm ? "lg:basis-full" : previewOpen ? "lg:basis-[45%]" : "lg:basis-full"
        }`}
      >
        <div className="sticky top-0 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-white/95 p-2 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95">
          <button
            type="button"
            onClick={() => setWideForm((w) => !w)}
            className="rounded-lg border border-zinc-300 px-2 py-1 text-xs font-medium dark:border-zinc-600"
            title="Form panelini genişlət"
          >
            ↔ Genişlət
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen((v) => !v)}
            className="rounded-lg border border-zinc-300 px-2 py-1 text-xs font-medium dark:border-zinc-600"
          >
            Önizləmə
          </button>
          <label className="ml-auto flex cursor-pointer items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={scrollSync}
              onChange={(e) => setScrollSync(e.target.checked)}
              className="rounded border-zinc-400"
            />
            Scroll sinx
          </label>
          {isDirty ? (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
              Saxlanmamış
            </span>
          ) : null}
          <button
            type="button"
            onClick={onDiscard}
            className="rounded-lg border border-zinc-300 px-3 py-1 text-xs font-medium dark:border-zinc-600"
          >
            İptal
          </button>
          <button
            type="button"
            disabled={!canSave || saving}
            onClick={() => void onSave()}
            className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saxlanır…" : "Saxla"}
          </button>
          {baselineData !== undefined &&
          previewData !== undefined &&
          canSave ? (
            <ChangeSummary
              baseline={baselineData}
              current={previewData}
              onSave={onSave}
              saving={saving}
              disabled={!canSave}
            />
          ) : null}
        </div>
        <div
          id="admin-form-scroll"
          className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800"
        >
          {children}
        </div>
      </div>

      {previewOpen ? (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:basis-[55%]">
          <div className="mb-2 flex flex-wrap gap-1">
            {deviceRows.map(({ key, icon, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setDevice(key)}
                className={`rounded-lg px-2 py-1 text-xs font-medium ${
                  device === key
                    ? "bg-violet-600 text-white"
                    : "bg-zinc-200 text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
                }`}
                title={`${label} (${PREVIEW_DEVICE_WIDTH[key]}px)`}
              >
                {icon} {PREVIEW_DEVICE_WIDTH[key]}
              </button>
            ))}
          </div>
          <PreviewFrame
            src={previewUrl}
            section={section}
            device={device}
            isSyncing={isSyncing}
            scrollSync={scrollSync}
            className="w-full"
          />
        </div>
      ) : null}
    </div>
  );
}
