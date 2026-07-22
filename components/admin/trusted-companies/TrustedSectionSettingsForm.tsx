

"use client";

import { useMemo, useState } from "react";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import SocialProof from "@/components/sections/SocialProof";
import { useToast } from "@/components/ToastProvider";
import type {
  TrustedCompanyDto,
  TrustedSectionSettingsDto,
} from "@/lib/services/trusted-company.service";

type Localized = { az: string; en: string; ru: string };

export function TrustedSectionSettingsForm({
  initialSettings,
  companies,
  onSaved,
}: {
  initialSettings: TrustedSectionSettingsDto;
  companies: TrustedCompanyDto[];
  onSaved: (settings: TrustedSectionSettingsDto) => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState<Localized>({
    az: initialSettings.titleAz,
    en: initialSettings.titleEn ?? "",
    ru: initialSettings.titleRu ?? "",
  });
  const [subtitle, setSubtitle] = useState<Localized>({
    az: initialSettings.subtitleAz ?? "",
    en: initialSettings.subtitleEn ?? "",
    ru: initialSettings.subtitleRu ?? "",
  });
  const [isSectionVisible, setIsSectionVisible] = useState(initialSettings.isSectionVisible);
  const [displayMode, setDisplayMode] = useState(initialSettings.displayMode);
  const [marqueeSpeed, setMarqueeSpeed] = useState(initialSettings.marqueeSpeed);
  const [marqueeDirection, setMarqueeDirection] = useState(initialSettings.marqueeDirection);
  const [pauseOnHover, setPauseOnHover] = useState(initialSettings.pauseOnHover);
  const [grayscale, setGrayscale] = useState(initialSettings.grayscale);
  const [logosPerRowDesktop, setLogosPerRowDesktop] = useState(
    initialSettings.logosPerRowDesktop,
  );
  const [logosPerRowTablet, setLogosPerRowTablet] = useState(
    initialSettings.logosPerRowTablet,
  );
  const [logosPerRowMobile, setLogosPerRowMobile] = useState(
    initialSettings.logosPerRowMobile,
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const previewData = useMemo(
    () => ({
      settings: {
        titleAz: title.az,
        titleEn: title.en || null,
        titleRu: title.ru || null,
        subtitleAz: subtitle.az || null,
        subtitleEn: subtitle.en || null,
        subtitleRu: subtitle.ru || null,
        isSectionVisible: true,
        displayMode,
        marqueeSpeed,
        marqueeDirection,
        pauseOnHover,
        grayscale,
        logosPerRowDesktop,
        logosPerRowTablet,
        logosPerRowMobile,
      },
      companies: companies
        .filter((c) => c.isActive)
        .map((c) => ({
          id: c.id,
          name: {
            az: c.nameAz,
            en: c.nameEn || c.nameAz,
            ru: c.nameRu || c.nameAz,
          },
          altText: {
            az: c.altTextAz || c.nameAz,
            en: c.altTextEn || c.nameEn || c.altTextAz || c.nameAz,
            ru: c.altTextRu || c.nameRu || c.altTextAz || c.nameAz,
          },
          logoLight: c.logoLight,
          logoDark: c.logoDark,
          websiteUrl: c.websiteUrl,
        })),
    }),
    [
      title,
      subtitle,
      displayMode,
      marqueeSpeed,
      marqueeDirection,
      pauseOnHover,
      grayscale,
      logosPerRowDesktop,
      logosPerRowTablet,
      logosPerRowMobile,
      companies,
    ],
  );

  async function handleSave() {
    setBusy(true);
    setErr(null);
    try {
      const body = {
        titleAz: title.az.trim(),
        titleEn: title.en.trim() || null,
        titleRu: title.ru.trim() || null,
        subtitleAz: subtitle.az.trim() || null,
        subtitleEn: subtitle.en.trim() || null,
        subtitleRu: subtitle.ru.trim() || null,
        isSectionVisible,
        displayMode,
        marqueeSpeed,
        marqueeDirection,
        pauseOnHover,
        grayscale,
        logosPerRowDesktop,
        logosPerRowTablet,
        logosPerRowMobile,
      };
      const res = await fetch("/api/admin/trusted-companies/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const j = (await res.json()) as {
        data?: TrustedSectionSettingsDto;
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

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        {err ? (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
            {err}
          </p>
        ) : null}

        <LocalizedInput label="Başlıq" value={title} onChange={setTitle} showEmptyIndicator />
        <LocalizedInput
          label="Alt başlıq (opsional)"
          value={subtitle}
          onChange={setSubtitle}
        />

        <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
          <input
            type="checkbox"
            checked={isSectionVisible}
            onChange={(e) => setIsSectionVisible(e.target.checked)}
          />
          Bölmə ana səhifədə göstərilsin
        </label>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Göstərmə rejimi
            </label>
            <select
              value={displayMode}
              onChange={(e) => setDisplayMode(e.target.value as "MARQUEE" | "GRID")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            >
              <option value="MARQUEE">Marquee (sürüşən)</option>
              <option value="GRID">Grid (şəbəkə)</option>
            </select>
            <p className="mt-1 text-xs text-gray-500">
              8-dən az loqoda avtomatik Grid göstərilir.
            </p>
          </div>

          <label className="flex items-center gap-2 self-end pb-2 text-sm text-gray-800 dark:text-gray-200">
            <input
              type="checkbox"
              checked={grayscale}
              onChange={(e) => setGrayscale(e.target.checked)}
            />
            Boz (grayscale) loqolar
          </label>
        </div>

        {displayMode === "MARQUEE" ? (
          <div className="grid grid-cols-2 gap-4 rounded-lg border border-dashed border-gray-300 p-3 dark:border-gray-600">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                Sürət (saniyə)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={marqueeSpeed}
                onChange={(e) => setMarqueeSpeed(Number(e.target.value) || 30)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                İstiqamət
              </label>
              <select
                value={marqueeDirection}
                onChange={(e) => setMarqueeDirection(e.target.value as "LEFT" | "RIGHT")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              >
                <option value="LEFT">Sola</option>
                <option value="RIGHT">Sağa</option>
              </select>
            </div>
            <label className="col-span-2 flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
              <input
                type="checkbox"
                checked={pauseOnHover}
                onChange={(e) => setPauseOnHover(e.target.checked)}
              />
              Üzərinə gələndə dayansın (pause on hover)
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 rounded-lg border border-dashed border-gray-300 p-3 dark:border-gray-600">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-200">
                Mobil
              </label>
              <input
                type="number"
                min={1}
                max={4}
                value={logosPerRowMobile}
                onChange={(e) => setLogosPerRowMobile(Number(e.target.value) || 2)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-200">
                Tablet
              </label>
              <input
                type="number"
                min={2}
                max={8}
                value={logosPerRowTablet}
                onChange={(e) => setLogosPerRowTablet(Number(e.target.value) || 4)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-200">
                Desktop
              </label>
              <input
                type="number"
                min={2}
                max={10}
                value={logosPerRowDesktop}
                onChange={(e) => setLogosPerRowDesktop(Number(e.target.value) || 6)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>
          </div>
        )}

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
          <SocialProof data={previewData} />
        </div>
      </div>
    </div>
  );
}
