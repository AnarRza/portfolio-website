/**
 * @file PolicyEditor.tsx
 * @description AZ/EN/RU TipTap HTML editors for cookie or privacy policy fields on `GdprConfig`.
 *
 * WHY: Reuses `BlogEditor` HTML variant to match existing CMS authoring patterns.
 * HOW: Per-locale tab + `BlogEditor` remount; PATCH only the three columns for the selected policy.
 * ALTERNATIVES: Markdown textarea (rejected: WYSIWYG parity with requirements).
 *
 * @dependencies @/components/admin/blog/BlogEditor, @/components/ToastProvider
 * @sideEffects PATCH `/api/admin/gdpr`
 */

"use client";

import { useCallback, useMemo, useState } from "react";

import BlogEditor from "@/components/admin/blog/BlogEditor";
import { useToast } from "@/components/ToastProvider";

type LocaleTab = "az" | "en" | "ru";

type Props = {
  policy: "cookie" | "privacy";
  initialAz: string;
  initialEn: string;
  initialRu: string;
  onSaved?: () => void;
};

function tabBtnClass(active: boolean) {
  return `px-3 py-1 text-xs font-semibold uppercase transition-colors ${
    active
      ? "border-b-2 border-primary text-primary"
      : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
  }`;
}

export default function PolicyEditor({
  policy,
  initialAz,
  initialEn,
  initialRu,
  onSaved,
}: Props) {
  const { toast } = useToast();
  const [tab, setTab] = useState<LocaleTab>("az");
  const [html, setHtml] = useState<{ az: string; en: string; ru: string }>({
    az: initialAz,
    en: initialEn,
    ru: initialRu,
  });

  const currentHtml = html[tab];

  const patchKey = useMemo(
    () =>
      policy === "cookie"
        ? ({
            cookiePolicyAz: html.az,
            cookiePolicyEn: html.en.trim() ? html.en : null,
            cookiePolicyRu: html.ru.trim() ? html.ru : null,
          } as const)
        : ({
            privacyPolicyAz: html.az,
            privacyPolicyEn: html.en.trim() ? html.en : null,
            privacyPolicyRu: html.ru.trim() ? html.ru : null,
          } as const),
    [html, policy],
  );

  const save = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/gdpr", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patchKey),
      });
      if (!res.ok) {
        toast("Saxlanılmadı", "error");
        return;
      }
      toast("Saxlanıldı", "success");
      onSaved?.();
    } catch {
      toast("Saxlanılmadı", "error");
    }
  }, [onSaved, patchKey, toast]);

  const title =
    policy === "cookie" ? "Cookie siyasəti (HTML)" : "Məxfilik siyasəti (HTML)";

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
        {(["az", "en", "ru"] as const).map((loc) => (
          <button
            key={loc}
            type="button"
            className={tabBtnClass(tab === loc)}
            onClick={() => setTab(loc)}
          >
            {loc}
          </button>
        ))}
      </div>
      <BlogEditor
        key={`${policy}-${tab}`}
        variant="html"
        initialHtml={currentHtml}
        onHtmlChange={(h) => setHtml((prev) => ({ ...prev, [tab]: h }))}
        autoSaveToast={false}
      />
      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={() => void save()}>
          Saxla
        </button>
      </div>
    </div>
  );
}
