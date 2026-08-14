/**
 * @file ProcessSettingsForm.tsx
 * @description Form for the `ProcessSectionSettings` singleton + live preview of the real `Process` section.
 *
 * WHY: Admin needs to see exactly what visitors will see (both layout modes) before saving.
 * HOW: Local draft state → `PATCH /api/admin/process/settings`; preview renders the actual public component.
 *
 * @dependencies react, @/components/sections/Process
 * @sideEffects PATCH via fetch
 */

"use client";

import { useMemo, useState } from "react";

import Process from "@/components/sections/Process";
import { useToast } from "@/components/ToastProvider";
import type {
  ProcessSectionSettingsDto,
  ProcessStepDto,
} from "@/lib/services/process.service";

type Localized = { az: string; en: string; ru: string };

export function ProcessSettingsForm({
  initialSettings,
  steps,
  onSaved,
}: {
  initialSettings: ProcessSectionSettingsDto;
  steps: ProcessStepDto[];
  onSaved: (settings: ProcessSectionSettingsDto) => void;
}) {
  const { toast } = useToast();
  const [eyebrow, setEyebrow] = useState<Localized>({
    az: initialSettings.eyebrowAz,
    en: initialSettings.eyebrowEn ?? "",
    ru: initialSettings.eyebrowRu ?? "",
  });
  const [heading, setHeading] = useState<Localized>({
    az: initialSettings.headingAz,
    en: initialSettings.headingEn ?? "",
    ru: initialSettings.headingRu ?? "",
  });
  const [subheading, setSubheading] = useState<Localized>({
    az: initialSettings.subheadingAz ?? "",
    en: initialSettings.subheadingEn ?? "",
    ru: initialSettings.subheadingRu ?? "",
  });
  const [isSectionVisible, setIsSectionVisible] = useState(initialSettings.isSectionVisible);
  const [layoutMode, setLayoutMode] = useState(initialSettings.layoutMode);
  const [showConnector, setShowConnector] = useState(initialSettings.showConnector);
  const [showStepNumbers, setShowStepNumbers] = useState(initialSettings.showStepNumbers);
  const [showDuration, setShowDuration] = useState(initialSettings.showDuration);
  const [showDeliverable, setShowDeliverable] = useState(initialSettings.showDeliverable);
  const [columnsDesktop, setColumnsDesktop] = useState(initialSettings.columnsDesktop);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const previewData = useMemo(
    () => ({
      settings: {
        eyebrowAz: eyebrow.az,
        eyebrowEn: eyebrow.en || null,
        eyebrowRu: eyebrow.ru || null,
        headingAz: heading.az,
        headingEn: heading.en || null,
        headingRu: heading.ru || null,
        subheadingAz: subheading.az || null,
        subheadingEn: subheading.en || null,
        subheadingRu: subheading.ru || null,
        isSectionVisible: true,
        layoutMode,
        showConnector,
        showStepNumbers,
        showDuration,
        showDeliverable,
        columnsDesktop,
        ctaLabelAz: null,
        ctaLabelEn: null,
        ctaLabelRu: null,
        ctaUrl: null,
      },
      steps: steps.filter((s) => s.isActive),
    }),
    [
      eyebrow,
      heading,
      subheading,
      layoutMode,
      showConnector,
      showStepNumbers,
      showDuration,
      showDeliverable,
      columnsDesktop,
      steps,
    ],
  );

  async function handleSave() {
    setBusy(true);
    setErr(null);
    try {
      const body = {
        eyebrowAz: eyebrow.az.trim(),
        eyebrowEn: eyebrow.en.trim() || null,
        eyebrowRu: eyebrow.ru.trim() || null,
        headingAz: heading.az.trim(),
        headingEn: heading.en.trim() || null,
        headingRu: heading.ru.trim() || null,
        subheadingAz: subheading.az.trim() || null,
        subheadingEn: subheading.en.trim() || null,
        subheadingRu: subheading.ru.trim() || null,
        isSectionVisible,
        layoutMode,
        showConnector,
        showStepNumbers,
        showDuration,
        showDeliverable,
        columnsDesktop,
      };
      const res = await fetch("/api/admin/process/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const j = (await res.json()) as {
        data?: ProcessSectionSettingsDto;
        error?: string;
      };
      if (!res.ok || !j.data) {
        throw new Error(typeof j.error === "string" ? j.error : "Save failed");
      }
      onSaved(j.data);
      toast("Ayarlar saxlanıldı", "success");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Xəta";
      setErr(msg);
      toast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  function LocField({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: Localized;
    onChange: (v: Localized) => void;
  }) {
    const [tab, setTab] = useState<"az" | "en" | "ru">("az");
    return (
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
        <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
          {(["az", "en", "ru"] as const).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => setTab(loc)}
              className={`px-3 py-1 text-xs font-semibold uppercase ${
                tab === loc ? "border-b-2 border-primary text-primary" : "text-gray-400"
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={value[tab]}
          onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        {err ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
            {err}
          </p>
        ) : null}

        <LocField label="Üst başlıq (eyebrow)" value={eyebrow} onChange={setEyebrow} />
        <LocField label="Başlıq" value={heading} onChange={setHeading} />
        <LocField label="Alt başlıq (opsional)" value={subheading} onChange={setSubheading} />

        <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
          <input
            type="checkbox"
            checked={isSectionVisible}
            onChange={(e) => setIsSectionVisible(e.target.checked)}
          />
          Bölmə ana səhifədə göstərilsin
        </label>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
            Layout
          </label>
          <select
            value={layoutMode}
            onChange={(e) => setLayoutMode(e.target.value as "TIMELINE" | "STEPPER")}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          >
            <option value="TIMELINE">Şaquli timeline</option>
            <option value="STEPPER">Üfüqi stepper</option>
          </select>
        </div>

        {layoutMode === "STEPPER" ? (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Sütun sayı (desktop)
            </label>
            <input
              type="number"
              min={3}
              max={5}
              value={columnsDesktop}
              onChange={(e) => setColumnsDesktop(Number(e.target.value) || 3)}
              className="w-32 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              checked={showConnector}
              onChange={(e) => setShowConnector(e.target.checked)}
            />
            Bağlayıcı xətt
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              checked={showStepNumbers}
              onChange={(e) => setShowStepNumbers(e.target.checked)}
            />
            Nömrələr
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              checked={showDuration}
              onChange={(e) => setShowDuration(e.target.checked)}
            />
            Müddət
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              checked={showDeliverable}
              onChange={(e) => setShowDeliverable(e.target.checked)}
            />
            Nəticə
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSave()}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Saxlanılır…" : "Ayarları saxla"}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-gray-300 p-2 dark:border-gray-600">
        <p className="mb-2 px-2 text-xs font-semibold uppercase text-gray-500">
          Canlı önizləmə
        </p>
        <div className="overflow-hidden rounded-lg">
          <Process data={previewData} />
        </div>
      </div>
    </div>
  );
}
