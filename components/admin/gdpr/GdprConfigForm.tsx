/**
 * @file GdprConfigForm.tsx
 * @description Admin editor for GDPR banner copy, category descriptions, activation toggle, and placement.
 *
 * WHY: Keeps banner messaging DB-driven while matching existing `LocalizedInput` UX.
 * HOW: Client load → local form state → PATCH `/api/admin/gdpr` with `GdprConfigPatchSchema` fields.
 * ALTERNATIVES: Single rich JSON field (rejected: harder to validate + diff in audits).
 *
 * @dependencies @/components/admin/shared/LocalizedInput, @/components/ToastProvider, @/lib/validations/gdpr.schema
 * @sideEffects PATCH `/api/admin/gdpr`
 */

"use client";

import { useCallback, useEffect, useState } from "react";

import type { GdprConfig } from "@prisma/client";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import { useToast } from "@/components/ToastProvider";
import type { GdprConfigPatchInput } from "@/lib/validations/gdpr.schema";
import { bannerPositionSchema } from "@/lib/validations/gdpr.schema";

type L = { az: string; en: string; ru: string };

type FormState = {
  bannerActive: boolean;
  bannerPosition: "bottom" | "bottom-left" | "bottom-right";
  title: L;
  description: L;
  necessaryLabel: L;
  necessaryDesc: L;
  analyticsLabel: L;
  analyticsDesc: L;
  marketingLabel: L;
  marketingDesc: L;
};

function emptyL(): L {
  return { az: "", en: "", ru: "" };
}

function nz(s: string): string | null {
  const t = s.trim();
  return t.length ? t : null;
}

function fromRow(row: GdprConfig): FormState {
  const pos = bannerPositionSchema.safeParse(row.bannerPosition);
  return {
    bannerActive: row.bannerActive,
    bannerPosition: pos.success ? pos.data : "bottom",
    title: {
      az: row.titleAz,
      en: row.titleEn ?? "",
      ru: row.titleRu ?? "",
    },
    description: {
      az: row.descriptionAz,
      en: row.descriptionEn ?? "",
      ru: row.descriptionRu ?? "",
    },
    necessaryLabel: {
      az: row.necessaryLabelAz,
      en: row.necessaryLabelEn ?? "",
      ru: row.necessaryLabelRu ?? "",
    },
    necessaryDesc: {
      az: row.necessaryDescAz,
      en: row.necessaryDescEn ?? "",
      ru: row.necessaryDescRu ?? "",
    },
    analyticsLabel: {
      az: row.analyticsLabelAz,
      en: row.analyticsLabelEn ?? "",
      ru: row.analyticsLabelRu ?? "",
    },
    analyticsDesc: {
      az: row.analyticsDescAz,
      en: row.analyticsDescEn ?? "",
      ru: row.analyticsDescRu ?? "",
    },
    marketingLabel: {
      az: row.marketingLabelAz,
      en: row.marketingLabelEn ?? "",
      ru: row.marketingLabelRu ?? "",
    },
    marketingDesc: {
      az: row.marketingDescAz,
      en: row.marketingDescEn ?? "",
      ru: row.marketingDescRu ?? "",
    },
  };
}

function toPatch(s: FormState): GdprConfigPatchInput {
  return {
    bannerActive: s.bannerActive,
    bannerPosition: s.bannerPosition,
    titleAz: s.title.az,
    titleEn: nz(s.title.en),
    titleRu: nz(s.title.ru),
    descriptionAz: s.description.az,
    descriptionEn: nz(s.description.en),
    descriptionRu: nz(s.description.ru),
    necessaryLabelAz: s.necessaryLabel.az,
    necessaryLabelEn: nz(s.necessaryLabel.en),
    necessaryLabelRu: nz(s.necessaryLabel.ru),
    necessaryDescAz: s.necessaryDesc.az,
    necessaryDescEn: nz(s.necessaryDesc.en),
    necessaryDescRu: nz(s.necessaryDesc.ru),
    analyticsLabelAz: s.analyticsLabel.az,
    analyticsLabelEn: nz(s.analyticsLabel.en),
    analyticsLabelRu: nz(s.analyticsLabel.ru),
    analyticsDescAz: s.analyticsDesc.az,
    analyticsDescEn: nz(s.analyticsDesc.en),
    analyticsDescRu: nz(s.analyticsDesc.ru),
    marketingLabelAz: s.marketingLabel.az,
    marketingLabelEn: nz(s.marketingLabel.en),
    marketingLabelRu: nz(s.marketingLabel.ru),
    marketingDescAz: s.marketingDesc.az,
    marketingDescEn: nz(s.marketingDesc.en),
    marketingDescRu: nz(s.marketingDesc.ru),
  };
}

type Props = {
  onSaved?: () => void;
};

export default function GdprConfigForm({ onSaved }: Props) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/gdpr", { credentials: "include" });
        if (!res.ok) throw new Error("load");
        const row = (await res.json()) as GdprConfig;
        if (!cancelled) setForm(fromRow(row));
      } catch {
        if (!cancelled) setForm(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(async () => {
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/gdpr", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPatch(form)),
      });
      if (!res.ok) {
        toast("Xəta", "error");
        return;
      }
      toast("Yadda saxlanıldı", "success");
      onSaved?.();
    } catch {
      toast("Xəta", "error");
    } finally {
      setSaving(false);
    }
  }, [form, onSaved, toast]);

  if (loading || !form) {
    return (
      <div className="space-y-4 rounded-xl border border-gray-200 p-6 dark:border-gray-700">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
        <div className="h-32 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
      </div>
    );
  }

  const set = useCallback((patch: Partial<FormState>) => {
    setForm((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  return (
    <div className="space-y-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
          <input
            type="checkbox"
            checked={form.bannerActive}
            onChange={(e) => set({ bannerActive: e.target.checked })}
            className="h-4 w-4 rounded border-gray-300"
          />
          Banner aktiv
        </label>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100">Banner mövqeyi</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              { id: "bottom", label: "Alt (full width)" },
              { id: "bottom-left", label: "Alt-sol" },
              { id: "bottom-right", label: "Alt-sağ" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => set({ bannerPosition: p.id })}
              className={`rounded-xl border p-4 text-left text-sm font-semibold transition ${
                form.bannerPosition === p.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-gray-200 hover:border-primary/40 dark:border-gray-700"
              }`}
            >
              <span className="mb-2 block text-xs font-normal text-gray-500">{p.label}</span>
              <span className="flex h-10 items-end justify-center gap-1">
                {p.id === "bottom" ? (
                  <span className="h-2 w-full rounded-sm bg-current" />
                ) : (
                  <>
                    <span className="h-8 flex-1 rounded-sm bg-gray-200 dark:bg-gray-800" />
                    <span
                      className={`h-2 w-10 rounded-sm bg-current ${
                        p.id === "bottom-left" ? "self-end" : "self-end"
                      }`}
                    />
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      <LocalizedInput label="Başlıq" value={form.title} onChange={(v) => set({ title: v })} />
      <LocalizedInput
        label="Açıqlama"
        value={form.description}
        onChange={(v) => set({ description: v })}
        multiline
        rows={4}
      />

      <details className="rounded-lg border border-gray-200 p-4 dark:border-gray-700" open>
        <summary className="cursor-pointer text-sm font-bold text-gray-900 dark:text-white">
          Zəruri kateqoriya
        </summary>
        <div className="mt-4 space-y-4">
          <LocalizedInput
            label="Ad"
            value={form.necessaryLabel}
            onChange={(v) => set({ necessaryLabel: v })}
          />
          <LocalizedInput
            label="Açıqlama"
            value={form.necessaryDesc}
            onChange={(v) => set({ necessaryDesc: v })}
            multiline
            rows={3}
          />
        </div>
      </details>

      <details className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <summary className="cursor-pointer text-sm font-bold text-gray-900 dark:text-white">
          Analitika
        </summary>
        <div className="mt-4 space-y-4">
          <LocalizedInput
            label="Ad"
            value={form.analyticsLabel}
            onChange={(v) => set({ analyticsLabel: v })}
          />
          <LocalizedInput
            label="Açıqlama"
            value={form.analyticsDesc}
            onChange={(v) => set({ analyticsDesc: v })}
            multiline
            rows={3}
          />
        </div>
      </details>

      <details className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
        <summary className="cursor-pointer text-sm font-bold text-gray-900 dark:text-white">
          Marketinq
        </summary>
        <div className="mt-4 space-y-4">
          <LocalizedInput
            label="Ad"
            value={form.marketingLabel}
            onChange={(v) => set({ marketingLabel: v })}
          />
          <LocalizedInput
            label="Açıqlama"
            value={form.marketingDesc}
            onChange={(v) => set({ marketingDesc: v })}
            multiline
            rows={3}
          />
        </div>
      </details>

      <div className="flex justify-end">
        <button type="button" disabled={saving} className="btn-primary" onClick={() => void save()}>
          {saving ? "Saxlanılır..." : "Saxla"}
        </button>
      </div>
    </div>
  );
}
