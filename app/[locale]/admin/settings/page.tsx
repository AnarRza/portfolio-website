

"use client";

import { useCallback, useEffect, useState } from "react";

import AdminLayout from "@/components/layout/AdminLayout";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import LocalizedTextarea from "@/components/admin/shared/LocalizedTextarea";
import {
  HEADING_FONTS,
  BODY_FONTS,
  DEFAULT_FONTS,
  type FontSelection,
} from "@/lib/design/fonts";

type L = { az: string; en: string; ru: string };
const emptyL = (): L => ({ az: "", en: "", ru: "" });

const TABS = [
  { key: "colors", label: "Rənglər" },
  { key: "texts", label: "Mətnlər" },
  { key: "fonts", label: "Şriftlər" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

type ColorData = {
  primary: string;
  accent: string;
  secondary: string;
  success: string;
  warning: string;
  danger: string;
  background: string;
  surface: string;
  text_primary: string;
  text_secondary: string;
  text_muted: string;
  border: string;
};

type TextData = {
  site_name: L;
  site_title: L;
  tagline: L;
  cta_primary: L;
  cta_secondary: L;
  cta_contact: L;
};

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("colors");
  const [data, setData] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => setData(d as Record<string, unknown>))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = useCallback(
    async (key: TabKey) => {
      setSaving(true);
      setMsg("");
      try {
        const res = await fetch("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, value: data[key] }),
        });
        setMsg(res.ok ? "Yadda saxlanıldı ✅" : "Xəta baş verdi ❌");
      } catch {
        setMsg("Xəta baş verdi ❌");
      } finally {
        setSaving(false);
        setTimeout(() => setMsg(""), 3000);
      }
    },
    [data],
  );

  const update = useCallback(
    (key: TabKey, value: unknown) => {
      setData((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center text-lg">
          Yüklənir...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Brand ayarları
          </h1>
          {msg ? (
            <span className="text-sm font-medium">{msg}</span>
          ) : null}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === t.key
                  ? "border-b-2 border-primary text-primary"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
          {activeTab === "colors" && (
            <ColorsTab
              value={data.colors as ColorData | undefined}
              onChange={(v) => update("colors", v)}
            />
          )}
          {activeTab === "texts" && (
            <TextsTab
              value={data.texts as TextData | undefined}
              onChange={(v) => update("texts", v)}
            />
          )}
          {activeTab === "fonts" && (
            <FontsTab
              value={data.fonts as FontSelection | undefined}
              onChange={(v) => update("fonts", v)}
            />
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={() => save(activeTab)}
              className="btn-primary"
            >
              {saving ? "Saxlanılır..." : "Yadda saxla"}
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

/* ──────── Colors Tab ──────── */

const COLOR_FIELDS = [
  { key: "primary", label: "Primary", desc: "Əsas brand rəngi" },
  { key: "accent", label: "Accent", desc: "Vurğu rəngi (CTA, linklər)" },
  { key: "secondary", label: "Secondary", desc: "Köməkçi rəng" },
  { key: "success", label: "Success", desc: "Uğur mesajları" },
  { key: "warning", label: "Warning", desc: "Xəbərdarlıq" },
  { key: "danger", label: "Danger", desc: "Xəta mesajları" },
  { key: "background", label: "Background", desc: "Əsas fon" },
  { key: "surface", label: "Surface", desc: "Kart/səth fonu" },
  { key: "text_primary", label: "Text Primary", desc: "Əsas mətn" },
  { key: "text_secondary", label: "Text Secondary", desc: "Köməkçi mətn" },
  { key: "text_muted", label: "Text Muted", desc: "Solğun mətn" },
  { key: "border", label: "Border", desc: "Sərhəd rəngi" },
] as const;

function ColorsTab({
  value,
  onChange,
}: {
  value: ColorData | undefined;
  onChange: (v: ColorData) => void;
}) {
  const d: ColorData = value ?? {
    primary: "#0f172a",
    accent: "#7c3aed",
    secondary: "#8b5cf6",
    success: "#059669",
    warning: "#d97706",
    danger: "#dc2626",
    background: "#ffffff",
    surface: "#ffffff",
    text_primary: "#0f172a",
    text_secondary: "#475569",
    text_muted: "#94a3b8",
    border: "#e2e8f0",
  };

  const set = (key: keyof ColorData, val: string) =>
    onChange({ ...d, [key]: val });

  return (
    <div className="space-y-6">
      <div className="mb-4 rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
        ⚠️ Rəng dəyişiklikləri bütün saytda tətbiq olunacaq. Dəyişikliklər real-time görünməz, saxladıqdan sonra səhifəni yeniləyin.
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {COLOR_FIELDS.map(({ key, label, desc }) => (
          <div key={key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              {label}
            </label>
            <p className="text-xs text-gray-500">{desc}</p>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={d[key]}
                onChange={(e) => set(key, e.target.value)}
                className="h-10 w-20 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
              />
              <input
                type="text"
                value={d[key]}
                onChange={(e) => set(key, e.target.value)}
                className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ──────── Texts Tab ──────── */

function TextsTab({
  value,
  onChange,
}: {
  value: TextData | undefined;
  onChange: (v: TextData) => void;
}) {
  const d: TextData = value ?? {
    site_name: emptyL(),
    site_title: emptyL(),
    tagline: emptyL(),
    cta_primary: emptyL(),
    cta_secondary: emptyL(),
    cta_contact: emptyL(),
  };

  const set = (key: keyof TextData, val: L) => onChange({ ...d, [key]: val });

  return (
    <div className="space-y-4">
      <LocalizedInput
        label="Site adı"
        value={d.site_name}
        onChange={(v) => set("site_name", v)}
      />
      <LocalizedInput
        label="Site başlığı"
        value={d.site_title}
        onChange={(v) => set("site_title", v)}
      />
      <LocalizedTextarea
        label="Tagline"
        value={d.tagline}
        onChange={(v) => set("tagline", v)}
        rows={2}
      />
      <LocalizedInput
        label="CTA primary"
        value={d.cta_primary}
        onChange={(v) => set("cta_primary", v)}
        placeholder="Başlayaq, Get Started, Начать"
      />
      <LocalizedInput
        label="CTA secondary"
        value={d.cta_secondary}
        onChange={(v) => set("cta_secondary", v)}
        placeholder="Ətraflı, Learn More, Подробнее"
      />
      <LocalizedInput
        label="CTA contact"
        value={d.cta_contact}
        onChange={(v) => set("cta_contact", v)}
        placeholder="Əlaqə, Contact, Контакт"
      />
    </div>
  );
}

/* ──────── Fonts Tab ──────── */

function FontsTab({
  value,
  onChange,
}: {
  value: FontSelection | undefined;
  onChange: (v: FontSelection) => void;
}) {
  const d: FontSelection = value ?? DEFAULT_FONTS;

  const set = (key: keyof FontSelection, val: string) =>
    onChange({ ...d, [key]: val });

  return (
    <div className="space-y-6">
      <div className="mb-4 rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
        ⚠️ Şrift dəyişiklikləri bütün saytda tətbiq olunacaq. Saxladıqdan sonra
        səhifəni yeniləyin.
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            Başlıq şrifti (heading)
          </label>
          <p className="text-xs text-gray-500">Bölmə başlıqları üçün</p>
          <select
            value={d.heading}
            onChange={(e) => set("heading", e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            {HEADING_FONTS.map((f) => (
              <option
                key={f.key}
                value={f.key}
                style={{ fontFamily: `var(${f.cssVar}), ${f.fallback}` }}
              >
                {f.label}
              </option>
            ))}
          </select>
          <p
            className="pt-1 text-2xl"
            style={{
              fontFamily: `var(${
                HEADING_FONTS.find((f) => f.key === d.heading)?.cssVar ??
                HEADING_FONTS[0].cssVar
              }), ${
                HEADING_FONTS.find((f) => f.key === d.heading)?.fallback ?? "serif"
              }`,
            }}
          >
            Nümunə başlıq mətni
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            Mətn şrifti (body)
          </label>
          <p className="text-xs text-gray-500">Adi mətnlər üçün</p>
          <select
            value={d.body}
            onChange={(e) => set("body", e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            {BODY_FONTS.map((f) => (
              <option
                key={f.key}
                value={f.key}
                style={{ fontFamily: `var(${f.cssVar}), ${f.fallback}` }}
              >
                {f.label}
              </option>
            ))}
          </select>
          <p
            className="pt-1 text-base"
            style={{
              fontFamily: `var(${
                BODY_FONTS.find((f) => f.key === d.body)?.cssVar ??
                BODY_FONTS[0].cssVar
              }), ${BODY_FONTS.find((f) => f.key === d.body)?.fallback ?? "sans-serif"}`,
            }}
          >
            Bu, seçilmiş mətn şriftinin necə göründüyünə dair nümunədir.
          </p>
        </div>
      </div>
    </div>
  );
}