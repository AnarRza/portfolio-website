/**
 * @file ProcessStepForm.tsx
 * @description Modal create/edit form for a single process step: localized fields with live
 * character counters, Lucide icon picker, duration/deliverable meta fields.
 *
 * WHY: Mirrors `TrustedCompanyForm` UX (in-modal, `LocalizedInput`-style tabs).
 * HOW: `POST /api/admin/process` vs `PATCH .../[id]` based on `initial`.
 *
 * @dependencies react, @/components/admin/shared/LucideIconPicker
 * @sideEffects POST/PATCH via `onSaved` callback
 */

"use client";

import { useEffect, useState } from "react";

import LucideIconPicker from "@/components/admin/shared/LucideIconPicker";
import type { ProcessStepDto } from "@/lib/services/process.service";

type Locale = "az" | "en" | "ru";
type Localized = { az: string; en: string; ru: string };
const LOCALES: Locale[] = ["az", "en", "ru"];

const emptyLoc = (): Localized => ({ az: "", en: "", ru: "" });

const TITLE_MAX = 40;
const DESCRIPTION_MAX = 140;
const DURATION_MAX = 24;

function locToApi(l: Localized): { az: string; en: string | null; ru: string | null } {
  return {
    az: l.az.trim(),
    en: l.en.trim() ? l.en.trim() : null,
    ru: l.ru.trim() ? l.ru.trim() : null,
  };
}

function CounterField({
  label,
  value,
  onChange,
  max,
  multiline,
  showEmptyIndicator,
}: {
  label: string;
  value: Localized;
  onChange: (v: Localized) => void;
  max: number;
  multiline?: boolean;
  showEmptyIndicator?: boolean;
}) {
  const [tab, setTab] = useState<Locale>("az");
  const current = value[tab] ?? "";
  const fieldClass =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-primary dark:border-gray-600 dark:bg-gray-700 dark:text-white";

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
        <span
          className={`text-xs ${current.length > max ? "font-semibold text-red-600" : "text-gray-400"}`}
        >
          {current.length}/{max}
        </span>
      </div>
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {LOCALES.map((loc) => (
          <button
            key={loc}
            type="button"
            onClick={() => setTab(loc)}
            className={`relative px-3 py-1 text-xs font-semibold uppercase transition-colors ${
              tab === loc
                ? "border-b-2 border-primary text-primary"
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
          >
            {loc}
            {showEmptyIndicator && !value[loc]?.trim() ? (
              <span
                className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-red-500"
                aria-hidden
                title="Tərcümə yoxdur"
              />
            ) : null}
          </button>
        ))}
      </div>
      {multiline ? (
        <textarea
          value={current}
          onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          rows={3}
          className={fieldClass}
        />
      ) : (
        <input
          type="text"
          value={current}
          onChange={(e) => onChange({ ...value, [tab]: e.target.value })}
          className={fieldClass}
        />
      )}
    </div>
  );
}

export function ProcessStepForm({
  open,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  initial: ProcessStepDto | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const [title, setTitle] = useState<Localized>(emptyLoc());
  const [description, setDescription] = useState<Localized>(emptyLoc());
  const [duration, setDuration] = useState<Localized>(emptyLoc());
  const [deliverable, setDeliverable] = useState<Localized>(emptyLoc());
  const [iconKey, setIconKey] = useState("LuSearch");
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErr(null);
    if (initial) {
      setTitle({ az: initial.titleAz, en: initial.titleEn ?? "", ru: initial.titleRu ?? "" });
      setDescription({
        az: initial.descriptionAz,
        en: initial.descriptionEn ?? "",
        ru: initial.descriptionRu ?? "",
      });
      setDuration({
        az: initial.durationAz ?? "",
        en: initial.durationEn ?? "",
        ru: initial.durationRu ?? "",
      });
      setDeliverable({
        az: initial.deliverableAz ?? "",
        en: initial.deliverableEn ?? "",
        ru: initial.deliverableRu ?? "",
      });
      setIconKey(initial.iconKey);
      setIsActive(initial.isActive);
    } else {
      setTitle(emptyLoc());
      setDescription(emptyLoc());
      setDuration(emptyLoc());
      setDeliverable(emptyLoc());
      setIconKey("LuSearch");
      setIsActive(true);
    }
  }, [open, initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const t = locToApi(title);
      const d = locToApi(description);
      const dur = locToApi(duration);
      const del = locToApi(deliverable);
      if (!t.az) {
        setErr("AZ başlıq mütləqdir");
        setBusy(false);
        return;
      }
      if (!d.az) {
        setErr("AZ təsvir mütləqdir");
        setBusy(false);
        return;
      }
      if (t.az.length > TITLE_MAX || d.az.length > DESCRIPTION_MAX) {
        setErr("Simvol limiti aşılıb");
        setBusy(false);
        return;
      }
      const body = {
        titleAz: t.az,
        titleEn: t.en,
        titleRu: t.ru,
        descriptionAz: d.az,
        descriptionEn: d.en,
        descriptionRu: d.ru,
        durationAz: dur.az || null,
        durationEn: dur.en,
        durationRu: dur.ru,
        deliverableAz: del.az || null,
        deliverableEn: del.en,
        deliverableRu: del.ru,
        iconKey,
        isActive,
      };

      const url = initial ? `/api/admin/process/${initial.id}` : "/api/admin/process";
      const method = initial ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(typeof j.error === "string" ? j.error : "Save failed");
      }
      await onSaved();
      onClose();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save error");
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {initial ? "Addımı redaktə et" : "Yeni addım"}
          </h2>
          <button
            type="button"
            className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {err ? (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
            {err}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start gap-3">
            <LucideIconPicker label="İkon" value={iconKey} onChange={setIconKey} />
            <label className="mt-6 flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Aktiv
            </label>
          </div>

          <CounterField
            label="Başlıq"
            value={title}
            onChange={setTitle}
            max={TITLE_MAX}
            showEmptyIndicator
          />
          <CounterField
            label="Təsvir"
            value={description}
            onChange={setDescription}
            max={DESCRIPTION_MAX}
            multiline
            showEmptyIndicator
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CounterField
              label="Müddət (opsional, məs. 3-5 gün)"
              value={duration}
              onChange={setDuration}
              max={DURATION_MAX}
            />
            <CounterField
              label="Nəticə (opsional, məs. Auditin hesabatı)"
              value={deliverable}
              onChange={setDeliverable}
              max={DURATION_MAX * 3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
              onClick={onClose}
            >
              Ləğv
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Saxlanılır…" : "Saxla"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
