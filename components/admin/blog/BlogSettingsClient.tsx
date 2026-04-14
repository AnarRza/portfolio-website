"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import { AdminErrorState } from "@/components/admin/shared/AdminErrorState";
import { useToast } from "@/components/ToastProvider";
import {
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
  mapFormSaveApiError,
} from "@/lib/utils/admin-errors";

type Localized = { az: string; en: string; ru: string };

const empty = (): Localized => ({ az: "", en: "", ru: "" });

export function BlogSettingsClient() {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<{ title: string; description: string } | null>(
    null,
  );
  const [heroOverline, setHeroOverline] = useState(empty);
  const [heroSubtitle, setHeroSubtitle] = useState(empty);
  const [newsletterTitle, setNewsletterTitle] = useState(empty);
  const [newsletterSubtitle, setNewsletterSubtitle] = useState(empty);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blog-settings", { credentials: "include" });
      const j = (await res.json()) as {
        error?: string;
        heroOverline?: Localized;
        heroSubtitle?: Localized;
        newsletterTitle?: Localized;
        newsletterSubtitle?: Localized;
      };
      if (!res.ok) {
        const b = mapDataFetchApiError(j.error, res.status);
        setLoadError({ title: b.title, description: `${b.description}\n\n${b.help}` });
        toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
        return;
      }
      setLoadError(null);
      if (j.heroOverline) setHeroOverline(j.heroOverline);
      if (j.heroSubtitle) setHeroSubtitle(j.heroSubtitle);
      if (j.newsletterTitle) setNewsletterTitle(j.newsletterTitle);
      if (j.newsletterSubtitle) setNewsletterSubtitle(j.newsletterSubtitle);
    } finally {
      setLoading(false);
    }
  }, [locale, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/blog-settings", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroOverline,
          heroSubtitle,
          newsletterTitle,
          newsletterSubtitle,
        }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        const b = mapFormSaveApiError(j.error ?? "Server error", { httpStatus: res.status });
        toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
        return;
      }
      toast("Saxlanıldı", "success");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Yüklənir…</p>;
  }

  if (loadError) {
    return (
      <AdminErrorState
        title={loadError.title}
        description={loadError.description}
        action={{
          label: "Yenidən cəhd et",
          onClick: () => {
            setLoadError(null);
            void load();
          },
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-16">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Hero</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          İctimai /blog səhifəsindəki overline və alt başlıq (AZ / EN / RU).
        </p>
        <div className="mt-4 space-y-4">
          <LocalizedInput label="Overline (məs: BLOG)" value={heroOverline} onChange={setHeroOverline} />
          <LocalizedInput
            label="Subtitle"
            value={heroSubtitle}
            onChange={setHeroSubtitle}
            multiline
            rows={3}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Newsletter CTA</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Blog siyahısındakı orta CTA blokunun başlığı və alt mətni.
        </p>
        <div className="mt-4 space-y-4">
          <LocalizedInput label="Başlıq" value={newsletterTitle} onChange={setNewsletterTitle} />
          <LocalizedInput
            label="Alt başlıq"
            value={newsletterSubtitle}
            onChange={setNewsletterSubtitle}
            multiline
            rows={3}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={saving}
        onClick={() => void save()}
        className="rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {saving ? "Saxlanır…" : "Saxla"}
      </button>
    </div>
  );
}
