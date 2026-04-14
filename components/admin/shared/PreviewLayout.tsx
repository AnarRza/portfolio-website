"use client";

import { useEffect, useState } from "react";

import ChangeSummary from "@/components/admin/shared/ChangeSummary";
import DraftPreviewButton from "@/components/admin/shared/DraftPreviewButton";

export type PreviewLayoutLivePreview = {
  /** Server preview-store section key (e.g. `hero`, `about`). */
  section: string;
  /** Path after locale; home is `""`. */
  path?: string;
  getPayload: () => unknown;
  onTokenIssued?: (token: string) => void;
};

export type PreviewLayoutProps = {
  children: React.ReactNode;
  previewData?: unknown;
  baselineData?: unknown;
  onSave: () => void | Promise<void>;
  onDiscard: () => void;
  isDirty: boolean;
  saving?: boolean;
  canSave?: boolean;
  /** When set, shows "Önizlə" (new tab, server token). */
  livePreview?: PreviewLayoutLivePreview;
  wideFormDefault?: boolean;
};

export default function PreviewLayout({
  children,
  previewData,
  baselineData,
  onSave,
  onDiscard,
  isDirty,
  saving = false,
  canSave = true,
  livePreview,
  wideFormDefault = false,
}: PreviewLayoutProps) {
  const [wideForm, setWideForm] = useState(wideFormDefault);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('[contenteditable="true"]')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (canSave) void onSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        onDiscard();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSave, onDiscard, onSave]);

  return (
    <div className="flex min-h-0 min-w-0 flex-col">
      <div className="sticky top-0 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-white/95 p-2 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95">
        <button
          type="button"
          onClick={() => setWideForm((w) => !w)}
          className="rounded-lg border border-zinc-300 px-2 py-1 text-xs font-medium dark:border-zinc-600"
          title="Form panelini genişlət"
        >
          ↔ Genişlət
        </button>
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
        {livePreview ? (
          <DraftPreviewButton
            section={livePreview.section}
            path={livePreview.path}
            getPayload={livePreview.getPayload}
            disabled={!isDirty}
            onTokenIssued={livePreview.onTokenIssued}
          />
        ) : null}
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
        className={`min-h-0 flex-1 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-800 ${
          wideForm ? "max-w-none" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}
