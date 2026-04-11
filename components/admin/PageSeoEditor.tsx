

"use client";

import { useCallback, useEffect, useState } from "react";
import { FaSave } from "react-icons/fa";

const PAGE_KEYS = ["home", "about", "blog", "contact"] as const;
type PageKey = (typeof PAGE_KEYS)[number];

type LocaleRecord = { az: string; en: string; ru: string };

type SeoPagePayload = {
  pageKey: string;
  title: LocaleRecord;
  description: LocaleRecord;
  ogImage: string | null;
  canonical: string | null;
  robots: string;
  jsonLd: unknown;
};

const emptyLocales = (): LocaleRecord => ({ az: "", en: "", ru: "" });

function titleLengthClass(len: number): string {
  if (len >= 50 && len <= 60) return "text-green-600 dark:text-green-400 font-medium";
  if ((len >= 45 && len <= 49) || (len >= 61 && len <= 70))
    return "text-amber-600 dark:text-amber-400 font-medium";
  return "text-red-600 dark:text-red-400 font-medium";
}

function descriptionLengthClass(len: number): string {
  if (len >= 150 && len <= 160) return "text-green-600 dark:text-green-400 font-medium";
  if ((len >= 130 && len <= 149) || (len >= 161 && len <= 175))
    return "text-amber-600 dark:text-amber-400 font-medium";
  return "text-red-600 dark:text-red-400 font-medium";
}

export default function PageSeoEditor() {
  const [pageKey, setPageKey] = useState<PageKey>("home");
  const [previewLocale, setPreviewLocale] = useState<keyof LocaleRecord>("az");
  const [title, setTitle] = useState<LocaleRecord>(emptyLocales);
  const [description, setDescription] = useState<LocaleRecord>(emptyLocales);
  const [ogImage, setOgImage] = useState("");
  const [canonical, setCanonical] = useState("");
  const [robots, setRobots] = useState("index,follow");
  const [jsonLdText, setJsonLdText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (key: PageKey) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/seo?pageKey=${encodeURIComponent(key)}`);
      if (!res.ok) {
        throw new Error("Yükləmə uğursuz oldu");
      }
      const data = (await res.json()) as SeoPagePayload;
      setTitle({
        az: data.title?.az ?? "",
        en: data.title?.en ?? "",
        ru: data.title?.ru ?? "",
      });
      setDescription({
        az: data.description?.az ?? "",
        en: data.description?.en ?? "",
        ru: data.description?.ru ?? "",
      });
      setOgImage(data.ogImage ?? "");
      setCanonical(data.canonical ?? "");
      setRobots(data.robots ?? "index,follow");
      setJsonLdText(
        data.jsonLd == null
          ? ""
          : JSON.stringify(data.jsonLd, null, 2),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xəta");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(pageKey);
  }, [pageKey, load]);

  const previewTitle = title[previewLocale] || title.en || title.az || "Title";
  const previewDesc =
    description[previewLocale] || description.en || description.az || "";

  const previewUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${previewLocale}${
          pageKey === "home" ? "" : `/${pageKey}`
        }`
      : `https://yoursite.com/${previewLocale}${
          pageKey === "home" ? "" : `/${pageKey}`
        }`;

  const handleSave = async () => {
    let parsedJsonLd: unknown = undefined;
    const trimmed = jsonLdText.trim();
    if (trimmed.length) {
      try {
        parsedJsonLd = JSON.parse(trimmed) as unknown;
      } catch {
        alert("JSON-LD etibarlı JSON deyil.");
        return;
      }
    } else {
      parsedJsonLd = null;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageKey,
          title,
          description,
          ogImage: ogImage.trim() || null,
          canonical: canonical.trim() || null,
          robots: robots.trim() || "index,follow",
          jsonLd: parsedJsonLd,
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(j?.message ?? "Saxlama uğursuz oldu");
      }
      alert("Səhifə SEO verilənləri yadda saxlanıldı.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xəta");
      alert(e instanceof Error ? e.message : "Xəta");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-blue-200 dark:border-blue-900/40 mb-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
        Səhifə SEO (verilənlər bazası)
      </h2>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
        Hər səhifə üçün ayrıca meta — dəyişikliklər dərhal saytın{" "}
        <code className="text-xs bg-gray-100 dark:bg-gray-900 px-1 rounded">
          generateMetadata
        </code>{" "}
        və JSON-LD ilə sinxronlaşır.
      </p>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 mb-3">{error}</p>
      )}

      <div className="flex flex-wrap gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
            Səhifə
          </label>
          <select
            value={pageKey}
            disabled={loading}
            onChange={(e) => setPageKey(e.target.value as PageKey)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm"
          >
            {PAGE_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
            Önizləmə dili
          </label>
          <select
            value={previewLocale}
            onChange={(e) =>
              setPreviewLocale(e.target.value as keyof LocaleRecord)
            }
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm"
          >
            <option value="az">AZ</option>
            <option value="en">EN</option>
            <option value="ru">RU</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            <FaSave /> {saving ? "Saxlanır…" : "Səhifə SEO saxla"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          {(["az", "en", "ru"] as const).map((lang) => (
            <div key={lang}>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                Title ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={title[lang]}
                onChange={(e) =>
                  setTitle((t) => ({ ...t, [lang]: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <p
                className={`text-xs mt-1 ${titleLengthClass(title[lang].length)}`}
              >
                {title[lang].length} simvol — ideal ~50–60
              </p>
            </div>
          ))}

          {(["az", "en", "ru"] as const).map((lang) => (
            <div key={lang}>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                Description ({lang.toUpperCase()})
              </label>
              <textarea
                rows={3}
                value={description[lang]}
                onChange={(e) =>
                  setDescription((d) => ({ ...d, [lang]: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm resize-y"
              />
              <p
                className={`text-xs mt-1 ${descriptionLengthClass(description[lang].length)}`}
              >
                {description[lang].length} simvol — ideal ~150–160
              </p>
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
              OG şəkil (path və ya tam URL)
            </label>
            <input
              type="text"
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              placeholder="/og-image.jpg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
              Canonical (istəyə bağlı)
            </label>
            <input
              type="text"
              value={canonical}
              onChange={(e) => setCanonical(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              placeholder="/az və ya tam URL"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
              Robots
            </label>
            <input
              type="text"
              value={robots}
              onChange={(e) => setRobots(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
              JSON-LD (əlavə sxem / @graph — boş buraxmaq olar)
            </label>
            <textarea
              rows={8}
              value={jsonLdText}
              onChange={(e) => setJsonLdText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs font-mono resize-y"
              placeholder='{"@graph":[...]}'
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            Google SERP önizləməsi
          </p>
          <div className="rounded-lg border border-gray-200 dark:border-gray-600 p-4 bg-gray-50 dark:bg-gray-900/50">
            <div className="text-blue-700 dark:text-blue-400 text-lg leading-snug line-clamp-2">
              {previewTitle || "—"}
            </div>
            <div className="text-green-700 dark:text-green-500 text-sm mt-1 truncate">
              {previewUrl}
            </div>
            <div className="text-gray-600 dark:text-gray-400 text-sm mt-2 line-clamp-3">
              {previewDesc || "—"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
