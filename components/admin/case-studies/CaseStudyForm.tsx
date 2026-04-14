/**
 * @file CaseStudyForm.tsx
 * @description Five-tab admin editor for case studies (localized fields, TipTap HTML, media, metrics, SEO).
 *
 * WHY: Centralizes create/edit flows with auto-save on existing drafts.
 * HOW: Client state → POST create or PATCH update; `BlogEditor` `variant="html"` for rich sections.
 * ALTERNATIVES: Separate new/edit components (rejected: duplicated validation wiring).
 *
 * @dependencies @/components/admin/blog/BlogEditor, @/components/ToastProvider
 * @sideEffects admin API writes, optional auto-save interval
 */

"use client";

import type { CaseStudyStatus } from "@prisma/client";

import type { CaseStudyWithMetrics } from "@/lib/repositories/case-study.repository";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import BlogEditor from "@/components/admin/blog/BlogEditor";
import { useAdminChromePreview } from "@/components/admin/shared/AdminChromeContext";
import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import LocalizedInput from "@/components/admin/shared/LocalizedInput";
import { GalleryUploader } from "@/components/admin/case-studies/GalleryUploader";
import { MetricsEditor, type MetricRow } from "@/components/admin/case-studies/MetricsEditor";
import { ServicesInput } from "@/components/admin/case-studies/ServicesInput";
import { SlugInput } from "@/components/admin/case-studies/SlugInput";
import { StatusActions } from "@/components/admin/case-studies/StatusActions";
import { useToast } from "@/components/ToastProvider";
import {
  adminErrorToastPayload,
  adminErrorToastPayloadWithSession,
  mapCaseStudyValidationError,
  mapFormSaveApiError,
  mapMediaUploadApiError,
  validateClientMediaFile,
} from "@/lib/utils/admin-errors";

type Localized = { az: string; en: string; ru: string };

function emptyLoc(): Localized {
  return { az: "", en: "", ru: "" };
}

function parsePackedSeoField(raw: string | null | undefined): Localized {
  if (!raw) return emptyLoc();
  const prefix = "__i18n__:";
  if (!raw.startsWith(prefix)) {
    return { az: raw, en: "", ru: "" };
  }
  try {
    const j = JSON.parse(raw.slice(prefix.length)) as {
      az?: string;
      en?: string;
      ru?: string;
    };
    return {
      az: j.az ?? "",
      en: j.en ?? "",
      ru: j.ru ?? "",
    };
  } catch {
    return { az: raw, en: "", ru: "" };
  }
}

function mapMetricsFromRow(row: CaseStudyWithMetrics | null): MetricRow[] {
  if (!row?.metrics?.length) return [];
  return row.metrics.map((m) => ({
    labelAz: m.labelAz,
    labelEn: m.labelEn ?? "",
    labelRu: m.labelRu ?? "",
    value: m.value,
    suffix: m.suffix ?? "",
  }));
}

type Props = {
  mode: "new" | "edit";
  locale: string;
  caseStudyId?: string;
  initial: CaseStudyWithMetrics | null;
};

export function CaseStudyForm({ mode, locale, caseStudyId, initial }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const { setPreviewOverride } = useAdminChromePreview();
  const [coverLibraryOpen, setCoverLibraryOpen] = useState(false);
  const [ogLibraryOpen, setOgLibraryOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [tab, setTab] = useState(0);
  const [contentLang, setContentLang] = useState<"az" | "en" | "ru">("az");

  const [slug, setSlug] = useState(initial?.slug ?? "");

  useEffect(() => {
    const trimmed = slug.trim();
    const path = trimmed
      ? `/case-studies/${encodeURIComponent(trimmed)}`
      : "/case-studies";
    setPreviewOverride({ path });
    return () => setPreviewOverride(null);
  }, [slug, setPreviewOverride]);
  const [status, setStatus] = useState<CaseStudyStatus>(
    initial?.status ?? "DRAFT",
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [title, setTitle] = useState<Localized>({
    az: initial?.titleAz ?? "",
    en: initial?.titleEn ?? "",
    ru: initial?.titleRu ?? "",
  });
  const [summary, setSummary] = useState<Localized>({
    az: initial?.summaryAz ?? "",
    en: initial?.summaryEn ?? "",
    ru: initial?.summaryRu ?? "",
  });
  const [client, setClient] = useState<Localized>({
    az: initial?.clientAz ?? "",
    en: initial?.clientEn ?? "",
    ru: initial?.clientRu ?? "",
  });
  const [industry, setIndustry] = useState<Localized>({
    az: initial?.industryAz ?? "",
    en: initial?.industryEn ?? "",
    ru: initial?.industryRu ?? "",
  });
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [year, setYear] = useState(
    initial?.year != null ? String(initial.year) : "",
  );
  const [projectUrl, setProjectUrl] = useState(initial?.projectUrl ?? "");
  const [services, setServices] = useState<string[]>(initial?.services ?? []);
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [galleryImages, setGalleryImages] = useState<string[]>(
    initial?.galleryImages ?? [],
  );
  const [metrics, setMetrics] = useState<MetricRow[]>(() =>
    mapMetricsFromRow(initial),
  );

  const [content, setContent] = useState<Localized>({
    az: initial?.contentAz ?? "<p></p>",
    en: initial?.contentEn ?? "<p></p>",
    ru: initial?.contentRu ?? "<p></p>",
  });
  const [challenge, setChallenge] = useState<Localized>({
    az: initial?.challengeAz ?? "<p></p>",
    en: initial?.challengeEn ?? "<p></p>",
    ru: initial?.challengeRu ?? "<p></p>",
  });
  const [solution, setSolution] = useState<Localized>({
    az: initial?.solutionAz ?? "<p></p>",
    en: initial?.solutionEn ?? "<p></p>",
    ru: initial?.solutionRu ?? "<p></p>",
  });
  const [result, setResult] = useState<Localized>({
    az: initial?.resultAz ?? "<p></p>",
    en: initial?.resultEn ?? "<p></p>",
    ru: initial?.resultRu ?? "<p></p>",
  });

  const [metaTitle, setMetaTitle] = useState<Localized>(() =>
    parsePackedSeoField(initial?.metaTitle),
  );
  const [metaDesc, setMetaDesc] = useState<Localized>(() =>
    parsePackedSeoField(initial?.metaDesc),
  );
  const [ogImage, setOgImage] = useState(initial?.ogImage ?? "");

  const id = caseStudyId ?? initial?.id;

  const buildPayload = useCallback(() => {
    const y = year.trim() ? parseInt(year, 10) : null;
    return {
      slug: slug.trim(),
      featured,
      title: {
        az: title.az.trim(),
        en: title.en.trim() || undefined,
        ru: title.ru.trim() || undefined,
      },
      summary: {
        az: summary.az.trim(),
        en: summary.en.trim() || undefined,
        ru: summary.ru.trim() || undefined,
      },
      content: {
        az: content.az,
        en: content.en || undefined,
        ru: content.ru || undefined,
      },
      client: {
        az: client.az.trim() || undefined,
        en: client.en.trim() || undefined,
        ru: client.ru.trim() || undefined,
      },
      industry: {
        az: industry.az.trim() || undefined,
        en: industry.en.trim() || undefined,
        ru: industry.ru.trim() || undefined,
      },
      challenge: {
        az: challenge.az,
        en: challenge.en || undefined,
        ru: challenge.ru || undefined,
      },
      solution: {
        az: solution.az,
        en: solution.en || undefined,
        ru: solution.ru || undefined,
      },
      result: {
        az: result.az,
        en: result.en || undefined,
        ru: result.ru || undefined,
      },
      coverImage: coverImage.trim() || null,
      galleryImages,
      duration: duration.trim() || null,
      year: y && !Number.isNaN(y) ? y : null,
      projectUrl: projectUrl.trim() || null,
      services,
      metaTitle: {
        az: metaTitle.az.trim() || undefined,
        en: metaTitle.en.trim() || undefined,
        ru: metaTitle.ru.trim() || undefined,
      },
      metaDesc: {
        az: metaDesc.az.trim() || undefined,
        en: metaDesc.en.trim() || undefined,
        ru: metaDesc.ru.trim() || undefined,
      },
      ogImage: ogImage.trim() || null,
      metrics: metrics
        .filter((m) => m.labelAz.trim() && m.value.trim())
        .map((m, i) => ({
          labelAz: m.labelAz.trim(),
          labelEn: m.labelEn.trim() || null,
          labelRu: m.labelRu.trim() || null,
          value: m.value.trim(),
          suffix: m.suffix.trim() || null,
          sortOrder: i,
        })),
    };
  }, [
    challenge,
    client,
    content,
    coverImage,
    duration,
    featured,
    galleryImages,
    industry,
    metaDesc,
    metaTitle,
    metrics,
    ogImage,
    projectUrl,
    result,
    services,
    slug,
    solution,
    summary,
    title,
    year,
  ]);

  const persistDraft = useCallback(async () => {
    if (!id) return;
    const body = buildPayload();
    const res = await fetch(`/api/admin/case-studies/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const j = (await res.json()) as { error?: string };
      throw new Error(j.error ?? "Save failed");
    }
    setLastSavedAt(new Date());
  }, [buildPayload, id]);

  const autoTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!id) return;
    autoTimer.current = setInterval(() => {
      void persistDraft().catch(() => {});
    }, 30_000);
    return () => {
      if (autoTimer.current) clearInterval(autoTimer.current);
    };
  }, [id, persistDraft]);

  const onCoverFile = async (file: File | null) => {
    if (!file || !file.type.startsWith("image/")) return;
    const pre = validateClientMediaFile(file);
    if (pre) {
      toast(adminErrorToastPayload(pre), "error");
      return;
    }
    const fd = new FormData();
    fd.set("file", file);
    fd.set("folder", "CASE_STUDIES");
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
        credentials: "include",
      });
      const j = (await res.json()) as {
        data?: { publicUrl?: string };
        error?: string;
        message?: string;
      };
      const url = j.data?.publicUrl;
      if (!res.ok || !url) {
        const raw =
          typeof j.message === "string"
            ? j.message
            : typeof j.error === "string"
              ? j.error
              : "Upload failed";
        const block = mapMediaUploadApiError(raw, { httpStatus: res.status, file });
        toast(adminErrorToastPayloadWithSession(block, { httpStatus: res.status, locale }), "error");
        return;
      }
      setCoverImage(url);
      toast("Cover yeniləndi", "success");
    } catch {
      const block = mapMediaUploadApiError("Network error", { file });
      toast(adminErrorToastPayload(block), "error");
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const body = buildPayload();
      if (mode === "new") {
        const res = await fetch("/api/admin/case-studies", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...body, status: "DRAFT" }),
        });
        const payload = (await res.json()) as {
          error?: string;
          issues?: unknown;
          data?: { id: string };
        };
        if (!res.ok) {
          if (res.status === 400 && payload.issues) {
            toast(adminErrorToastPayload(mapCaseStudyValidationError(payload.issues)), "error");
          } else {
            toast(
              adminErrorToastPayloadWithSession(
                mapFormSaveApiError(payload.error ?? "Server error", { httpStatus: res.status }),
                { httpStatus: res.status, locale },
              ),
              "error",
            );
          }
          return;
        }
        if (!payload.data?.id) {
          toast(adminErrorToastPayload(mapFormSaveApiError("Server error", { httpStatus: res.status })), "error");
          return;
        }
        toast("Yaradıldı", "success");
        router.replace(`/${locale}/admin/case-studies/${payload.data.id}/edit`);
        return;
      }
      if (!id) return;
      await persistDraft();
      toast("Saxlanıldı", "success");
    } finally {
      setSaving(false);
    }
  };

  const titleForSlug = useMemo(
    () => (title.en.trim() ? title.en : title.az),
    [title.en, title.az],
  );

  const metaTitleLen = metaTitle.az.length;
  const metaDescLen = metaDesc.az.length;

  const tabs = [
    "Əsas",
    "Məzmun",
    "Media",
    "Metrikalar",
    "SEO",
  ] as const;

  return (
    <>
    <ImageUploadModal
      open={coverLibraryOpen}
      onClose={() => setCoverLibraryOpen(false)}
      onSelect={(url) => {
        setCoverImage(url);
        setCoverLibraryOpen(false);
        toast("Cover seçildi", "success");
      }}
      folder="CASE_STUDIES"
      title="Cover — kitabxana"
    />
    <ImageUploadModal
      open={ogLibraryOpen}
      onClose={() => setOgLibraryOpen(false)}
      onSelect={(url) => {
        setOgImage(url);
        setOgLibraryOpen(false);
        toast("OG şəkil seçildi", "success");
      }}
      folder="CASE_STUDIES"
      title="OG şəkil — kitabxana"
    />
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
        {tabs.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setTab(i)}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              tab === i
                ? "bg-primary text-white"
                : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 0 ? (
        <div className="space-y-4">
          <LocalizedInput label="Başlıq" value={title} onChange={setTitle} />
          <LocalizedInput
            label="Qısa xülasə (≤150)"
            value={summary}
            onChange={setSummary}
            multiline
            rows={3}
          />
          <LocalizedInput label="Müştəri" value={client} onChange={setClient} />
          <LocalizedInput label="Sənaye" value={industry} onChange={setIndustry} />
          <SlugInput
            value={slug}
            onChange={setSlug}
            titleForAuto={titleForSlug}
            excludeCaseStudyId={id}
            disabled={saving}
          />
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium">Müddət</label>
              <input
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">İl</label>
              <input
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Layihə URL</label>
              <input
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
                value={projectUrl}
                onChange={(e) => setProjectUrl(e.target.value)}
              />
            </div>
          </div>
          <ServicesInput value={services} onChange={setServices} />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Ana səhifədə featured
          </label>
        </div>
      ) : null}

      {tab === 1 ? (
        <div className="space-y-4">
          <div className="flex gap-1">
            {(["az", "en", "ru"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setContentLang(l)}
                className={`rounded px-3 py-1 text-xs font-bold uppercase ${
                  contentLang === l
                    ? "bg-primary text-white"
                    : "bg-gray-100 dark:bg-gray-800"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">Əsas məzmun (HTML)</p>
          <BlogEditor
            key={`c-${contentLang}`}
            variant="html"
            initialHtml={content[contentLang]}
            onHtmlChange={(html) =>
              setContent((prev) => ({ ...prev, [contentLang]: html }))
            }
            onHtmlAutoSave={async (html) => {
              setContent((prev) => ({ ...prev, [contentLang]: html }));
              if (id) await persistDraft();
            }}
            autoSaveToast={false}
            className="rounded-lg border border-border"
          />
          <p className="text-xs text-muted">Çətinlik</p>
          <BlogEditor
            key={`ch-${contentLang}`}
            variant="html"
            initialHtml={challenge[contentLang]}
            onHtmlChange={(html) =>
              setChallenge((prev) => ({ ...prev, [contentLang]: html }))
            }
            onHtmlAutoSave={async (html) => {
              setChallenge((prev) => ({ ...prev, [contentLang]: html }));
              if (id) await persistDraft();
            }}
            autoSaveToast={false}
            className="rounded-lg border border-border"
          />
          <p className="text-xs text-muted">Həll</p>
          <BlogEditor
            key={`so-${contentLang}`}
            variant="html"
            initialHtml={solution[contentLang]}
            onHtmlChange={(html) =>
              setSolution((prev) => ({ ...prev, [contentLang]: html }))
            }
            onHtmlAutoSave={async (html) => {
              setSolution((prev) => ({ ...prev, [contentLang]: html }));
              if (id) await persistDraft();
            }}
            autoSaveToast={false}
            className="rounded-lg border border-border"
          />
          <p className="text-xs text-muted">Nəticə</p>
          <BlogEditor
            key={`re-${contentLang}`}
            variant="html"
            initialHtml={result[contentLang]}
            onHtmlChange={(html) =>
              setResult((prev) => ({ ...prev, [contentLang]: html }))
            }
            onHtmlAutoSave={async (html) => {
              setResult((prev) => ({ ...prev, [contentLang]: html }));
              if (id) await persistDraft();
            }}
            autoSaveToast={false}
            className="rounded-lg border border-border"
          />
        </div>
      ) : null}

      {tab === 2 ? (
        <div className="space-y-4">
          <label className="text-sm font-medium">Cover (16:9)</label>
          <div
            className="relative aspect-video w-full max-w-xl overflow-hidden rounded-xl border border-dashed border-gray-300 dark:border-gray-600"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void onCoverFile(e.dataTransfer.files?.[0] ?? null);
            }}
          >
            {coverImage ? (
              <Image
                src={coverImage}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted">
                Şəkil buraxın və ya seçin
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void onCoverFile(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
              onClick={() => setCoverLibraryOpen(true)}
            >
              Kitabxanadan cover
            </button>
          </div>
          <GalleryUploader
            value={galleryImages}
            onChange={setGalleryImages}
          />
        </div>
      ) : null}

      {tab === 3 ? (
        <MetricsEditor value={metrics} onChange={setMetrics} />
      ) : null}

      {tab === 4 ? (
        <div className="space-y-4">
          <LocalizedInput
            label="Meta title"
            value={metaTitle}
            onChange={setMetaTitle}
          />
          <p className="text-xs text-muted">{metaTitleLen}/60 (AZ tövsiyə)</p>
          <LocalizedInput
            label="Meta description"
            value={metaDesc}
            onChange={setMetaDesc}
            multiline
            rows={3}
          />
          <p className="text-xs text-muted">{metaDescLen}/160 (AZ tövsiyə)</p>
          <label className="text-sm font-medium">OG şəkil URL</label>
          <input
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
            value={ogImage}
            onChange={(e) => setOgImage(e.target.value)}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="file"
              accept="image/*"
              className="text-sm"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const pre = validateClientMediaFile(file);
                if (pre) {
                  toast(adminErrorToastPayload(pre), "error");
                  e.target.value = "";
                  return;
                }
                const fd = new FormData();
                fd.set("file", file);
                fd.set("folder", "CASE_STUDIES");
                try {
                  const res = await fetch("/api/admin/media", {
                    method: "POST",
                    body: fd,
                    credentials: "include",
                  });
                  const j = (await res.json()) as {
                    data?: { publicUrl?: string };
                    error?: string;
                    message?: string;
                  };
                  const url = j.data?.publicUrl;
                  if (!res.ok || !url) {
                    const raw =
                      typeof j.message === "string"
                        ? j.message
                        : typeof j.error === "string"
                          ? j.error
                          : "Upload failed";
                    const block = mapMediaUploadApiError(raw, { httpStatus: res.status, file });
                    toast(
                      adminErrorToastPayloadWithSession(block, {
                        httpStatus: res.status,
                        locale,
                      }),
                      "error",
                    );
                    e.target.value = "";
                    return;
                  }
                  setOgImage(url);
                  toast("OG şəkil yükləndi", "success");
                } catch {
                  toast(
                    adminErrorToastPayload(mapMediaUploadApiError("Network error", { file })),
                    "error",
                  );
                }
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-2 py-1 text-xs dark:border-gray-600"
              onClick={() => setOgLibraryOpen(true)}
            >
              Kitabxana (OG)
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4 dark:border-gray-700">
        <div className="text-xs text-gray-500">
          Status: <strong>{status}</strong>
          {lastSavedAt ? (
            <span className="ml-2">
              Son saxlama:{" "}
              {lastSavedAt.toLocaleTimeString("az-AZ", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {id && slug ? (
            <button
              type="button"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
              onClick={() =>
                window.open(
                  `/${locale}/case-studies/${encodeURIComponent(slug)}?preview=true`,
                  "_blank",
                )
              }
            >
              Önizləmə
            </button>
          ) : null}
          <button
            type="button"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            disabled={saving}
            onClick={() => void save()}
          >
            {mode === "new" ? "Yarat" : "Saxla"}
          </button>
        </div>
      </div>

      {id ? (
        <StatusActions
          id={id}
          status={status}
          busy={saving}
          onDone={(next) => {
            if (next) setStatus(next);
            toast("Status yeniləndi", "success");
            router.refresh();
          }}
          onError={(m) =>
            toast(
              adminErrorToastPayloadWithSession(mapFormSaveApiError(m, {}), {
                httpStatus: 0,
                locale,
              }),
              "error",
            )
          }
        />
      ) : null}
    </div>
    </>
  );
}
