"use client";



import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { JSONContent } from "@tiptap/core";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaSave, FaEye } from "react-icons/fa";

import BlogEditor from "@/components/admin/blog/BlogEditor";
import { useAdminChromePreview } from "@/components/admin/shared/AdminChromeContext";
import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import AdminLayout from "@/components/layout/AdminLayout";
import { useToast } from "@/components/ToastProvider";
import { cn } from "@/lib/cn";
import {
  adminErrorToastPayload,
  adminErrorToastPayloadWithSession,
  mapFormSaveApiError,
  mapMediaUploadApiError,
  validateClientMediaFile,
} from "@/lib/utils/admin-errors";
import type { BlogEditorInitialPayload, LocalizedStrings } from "@/lib/mappers/blog-editor-initial";

type Lang = "az" | "en" | "ru";

type PublishMode = "draft" | "published" | "scheduled";

const META_TITLE_MAX = 60;
const META_DESC_MAX = 160;

const EMPTY_DOC: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function emptyLocalizedStrings(): LocalizedStrings {
  return { az: "", en: "", ru: "" };
}

function emptyLocalizedDocs(): { az: JSONContent; en: JSONContent; ru: JSONContent } {
  return { az: EMPTY_DOC, en: EMPTY_DOC, ru: EMPTY_DOC };
}

function slugifyTitle(title: string): string {
  const t = title.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const s = t
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return s || "meqale";
}

function datetimeLocalToIso(local: string): string | null {
  if (!local) return null;
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function siteBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  if (raw) {
    try {
      const u = new URL(raw);
      return `${u.protocol}//${u.host}`;
    } catch {
      /* fall through */
    }
  }
  if (typeof window !== "undefined") return window.location.origin;
  return "http://localhost:3000";
}

type Props = {
  mode: "new" | "edit";
  locale: string;
  allTagNames: string[];
  initial: BlogEditorInitialPayload | null;
};

export default function BlogPostEditorClient({
  mode,
  locale,
  allTagNames,
  initial,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const { setPreviewOverride } = useAdminChromePreview();

  const [lang, setLang] = useState<Lang>("az");
  const [postId, setPostId] = useState<string | null>(initial?.id ?? null);
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugManual, setSlugManual] = useState(!!initial?.slug);

  useEffect(() => {
    const trimmed = slug.trim();
    const path = trimmed
      ? `/blog/${encodeURIComponent(trimmed)}`
      : "/blog";
    setPreviewOverride({ path });
    return () => setPreviewOverride(null);
  }, [slug, setPreviewOverride]);
  const [title, setTitle] = useState<LocalizedStrings>(
    initial?.title ?? emptyLocalizedStrings(),
  );
  const [excerpt, setExcerpt] = useState<LocalizedStrings>(
    initial?.excerpt ?? emptyLocalizedStrings(),
  );
  const [content, setContent] = useState<{
    az: JSONContent;
    en: JSONContent;
    ru: JSONContent;
  }>(initial?.content ?? emptyLocalizedDocs());
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? "");
  const [publishMode, setPublishMode] = useState<PublishMode>(() => {
    if (!initial) return "draft";
    if (initial.published) return "published";
    if (initial.scheduledAtInput) return "scheduled";
    return "draft";
  });
  const [scheduledAtInput, setScheduledAtInput] = useState(
    initial?.scheduledAtInput ?? "",
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(initial?.tags ?? []);
  const [tagQuery, setTagQuery] = useState("");
  const [newTag, setNewTag] = useState("");
  const [seoMetaTitle, setSeoMetaTitle] = useState<LocalizedStrings>(
    initial?.seoMetaTitle ?? emptyLocalizedStrings(),
  );
  const [seoMetaDescription, setSeoMetaDescription] = useState<LocalizedStrings>(
    initial?.seoMetaDescription ?? emptyLocalizedStrings(),
  );
  const [author] = useState(initial?.author ?? "Admin");
  const [category, setCategory] = useState(initial?.category ?? "Technology");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [coverDrag, setCoverDrag] = useState(false);
  const [coverLibraryOpen, setCoverLibraryOpen] = useState(false);

  useEffect(() => {
    if (slugManual) return;
    const next = slugifyTitle(title.az);
    setSlug(next);
  }, [title.az, slugManual]);

  const previewSlug = slug.trim() || slugifyTitle(title.az);
  const previewUrl = `${siteBaseUrl()}/${locale}/blog/${previewSlug}`;

  const mergedTagPool = useMemo(() => {
    const set = new Set([...allTagNames, ...selectedTags]);
    return [...set].sort((a, b) => a.localeCompare(b, "az"));
  }, [allTagNames, selectedTags]);

  const filteredTags = useMemo(() => {
    const q = tagQuery.trim().toLowerCase();
    if (!q) return mergedTagPool;
    return mergedTagPool.filter((t) => t.toLowerCase().includes(q));
  }, [mergedTagPool, tagQuery]);

  const toggleTag = useCallback((name: string) => {
    setSelectedTags((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name],
    );
  }, []);

  const addNewTag = useCallback(() => {
    const n = newTag.trim();
    if (!n) return;
    setSelectedTags((prev) => (prev.includes(n) ? prev : [...prev, n]));
    setNewTag("");
  }, [newTag]);

  const persist = useCallback(
    async (opts?: { redirectAfter?: boolean }) => {
      setSaving(true);
      try {
        const published = publishMode === "published";
        const scheduledIso =
          publishMode === "scheduled"
            ? datetimeLocalToIso(scheduledAtInput)
            : null;
        if (publishMode === "scheduled" && !scheduledIso) {
          toast("Planlaşdırılmış dərc üçün tarix/saat seçin", "warning");
          setSaving(false);
          return;
        }

        const body: Record<string, unknown> = {
          slug,
          title,
          excerpt,
          content,
          coverImage,
          published,
          tags: selectedTags,
          author,
          category,
          featured,
          seo: {
            metaTitle: seoMetaTitle,
            metaDescription: seoMetaDescription,
            keywords: [],
          },
        };

        if (publishMode === "scheduled" && scheduledIso) {
          body.scheduledAt = scheduledIso;
        }

        if (postId) {
          body.id = postId;
        }

        if (published) {
          body.publishedAt = initial?.publishedAt ?? new Date().toISOString();
        }

        const url = postId
          ? `/api/admin/blog/${postId}`
          : "/api/admin/blog";
        const method = postId ? "PUT" : "POST";
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          post?: { id: string };
        };

        if (!res.ok) {
          const b = mapFormSaveApiError(data.error ?? "Server error", { httpStatus: res.status });
          toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
          return;
        }

        toast("Saxlanıldı", "success");
        const newId = data.post?.id;
        if (newId) setPostId(newId);
        if (mode === "new" && newId && opts?.redirectAfter !== false) {
          router.replace(`/${locale}/admin/blog/${newId}/edit`);
        }
      } catch {
        toast(adminErrorToastPayload(mapFormSaveApiError("Network error", {})), "error");
      } finally {
        setSaving(false);
      }
    },
    [
      author,
      category,
      content,
      coverImage,
      excerpt,
      featured,
      initial?.publishedAt,
      mode,
      postId,
      publishMode,
      router,
      scheduledAtInput,
      selectedTags,
      seoMetaDescription,
      seoMetaTitle,
      slug,
      title,
      toast,
      locale,
    ],
  );

  const onCoverDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setCoverDrag(false);
      const file = e.dataTransfer.files?.[0];
      if (!file || !file.type.startsWith("image/")) {
        toast("Yalnız şəkil faylı buraxın", "warning");
        return;
      }
      const pre = validateClientMediaFile(file);
      if (pre) {
        toast(adminErrorToastPayload(pre), "error");
        return;
      }
      const fd = new FormData();
      fd.set("file", file);
      fd.set("folder", "BLOG");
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
        toast("Şəkil yükləndi", "success");
      } catch {
        const block = mapMediaUploadApiError("Network error", { file });
        toast(adminErrorToastPayload(block), "error");
      }
    },
    [locale, toast],
  );

  const onCoverFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const pre = validateClientMediaFile(file);
      if (pre) {
        toast(adminErrorToastPayload(pre), "error");
        return;
      }
      const fd = new FormData();
      fd.set("file", file);
      fd.set("folder", "BLOG");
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
        toast("Şəkil yükləndi", "success");
      } catch {
        const block = mapMediaUploadApiError("Network error", { file });
        toast(adminErrorToastPayload(block), "error");
      }
    },
    [locale, toast],
  );

  const openPreview = useCallback(() => {
    const s = previewSlug;
    if (!s) {
      toast("Əvvəl slug və ya AZ başlıq doldurun", "info");
      return;
    }
    const cleanSlug = s.replace(/^\/+/, "");
    window.open(`/${locale}/blog/${encodeURIComponent(cleanSlug)}?preview=true`, "_blank", "noopener,noreferrer");
  }, [locale, previewSlug, toast]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void persist();
  };

  const mtLen = seoMetaTitle[lang].length;
  const mdLen = seoMetaDescription[lang].length;

  return (
    <AdminLayout>
      <ImageUploadModal
        open={coverLibraryOpen}
        onClose={() => setCoverLibraryOpen(false)}
        folder="BLOG"
        title="Örtük — kitabxana"
        onSelect={(url) => {
          setCoverImage(url);
          setCoverLibraryOpen(false);
          toast("Cover seçildi", "success");
        }}
      />
      <form onSubmit={onSubmit} className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/admin/blog`}
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
            >
              <FaArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Blog siyahısı
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {mode === "new" ? "Yeni məqalə" : "Məqaləni redaktə et"}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openPreview}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
            >
              <FaEye className="h-3.5 w-3.5" aria-hidden />
              Önizləmə
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <FaSave className="h-3.5 w-3.5" aria-hidden />
              {saving ? "Saxlanır…" : "Saxla"}
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
          {(["az", "en", "ru"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={cn(
                "rounded-md px-4 py-2 text-sm font-semibold transition-colors",
                lang === code
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700",
              )}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-10">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <label className="sr-only" htmlFor={`blog-title-${lang}`}>
                Başlıq
              </label>
              <input
                id={`blog-title-${lang}`}
                value={title[lang]}
                onChange={(e) =>
                  setTitle((prev) => ({ ...prev, [lang]: e.target.value }))
                }
                placeholder="Məqalənin başlığı..."
                className="w-full border-0 border-b-2 border-transparent bg-transparent text-3xl font-bold text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:text-white dark:placeholder:text-gray-500"
              />
            </div>
            <div>
              <label className="sr-only" htmlFor={`blog-excerpt-${lang}`}>
                Xülasə
              </label>
              <textarea
                id={`blog-excerpt-${lang}`}
                value={excerpt[lang]}
                onChange={(e) =>
                  setExcerpt((prev) => ({ ...prev, [lang]: e.target.value }))
                }
                placeholder="Qısa xülasə (SEO üçün vacibdir)..."
                rows={2}
                className="w-full resize-y rounded-lg border border-gray-200 bg-white px-3 py-2 text-base text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
              />
            </div>
            <BlogEditor
              key={lang}
              initialContent={content[lang]}
              onChange={(doc) =>
                setContent((prev) => ({ ...prev, [lang]: doc }))
              }
              onAutoSave={async () => {
                if (!postId) return;
                const res = await fetch("/api/admin/blog/auto-save", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  credentials: "include",
                  body: JSON.stringify({
                    id: postId,
                    title,
                    excerpt,
                    content,
                    coverImage,
                  }),
                });
                if (!res.ok) throw new Error("auto-save failed");
              }}
            />
          </div>

          <div className="space-y-6 lg:col-span-3">
            <div className="sticky top-4 space-y-6">
              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Yayım
                </h2>
                <div className="space-y-3">
                  <div className="flex flex-col gap-2">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                      <input
                        type="radio"
                        name="publishMode"
                        checked={publishMode === "draft"}
                        onChange={() => setPublishMode("draft")}
                      />
                      Qaralama
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                      <input
                        type="radio"
                        name="publishMode"
                        checked={publishMode === "published"}
                        onChange={() => setPublishMode("published")}
                      />
                      Dərc olundu
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                      <input
                        type="radio"
                        name="publishMode"
                        checked={publishMode === "scheduled"}
                        onChange={() => setPublishMode("scheduled")}
                      />
                      Planlaşdırılmış
                    </label>
                  </div>
                  {publishMode === "scheduled" ? (
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">
                        Dərc tarixi
                      </label>
                      <input
                        type="datetime-local"
                        value={scheduledAtInput}
                        onChange={(e) => setScheduledAtInput(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPublishMode("published");
                        void persist();
                      }}
                      disabled={saving}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Dərc et
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPublishMode("draft");
                        void persist();
                      }}
                      disabled={saving}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700 disabled:opacity-50"
                    >
                      Qaralamaya qaytar
                    </button>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  SEO
                </h2>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">
                      Slug
                    </label>
                    <input
                      value={slug}
                      onChange={(e) => {
                        setSlugManual(true);
                        setSlug(e.target.value);
                      }}
                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    />
                    <p className="mt-1 break-all text-xs text-gray-500 dark:text-gray-400">
                      {previewUrl.replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between text-xs font-medium text-gray-600 dark:text-gray-300">
                      <span>Meta başlıq ({lang.toUpperCase()})</span>
                      <span
                        className={cn(
                          mtLen > META_TITLE_MAX ? "text-red-500" : "text-gray-400",
                        )}
                      >
                        {mtLen}/{META_TITLE_MAX}
                      </span>
                    </label>
                    <input
                      value={seoMetaTitle[lang]}
                      onChange={(e) =>
                        setSeoMetaTitle((p) => ({
                          ...p,
                          [lang]: e.target.value,
                        }))
                      }
                      maxLength={META_TITLE_MAX + 20}
                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 flex justify-between text-xs font-medium text-gray-600 dark:text-gray-300">
                      <span>Meta təsvir ({lang.toUpperCase()})</span>
                      <span
                        className={cn(
                          mdLen > META_DESC_MAX ? "text-red-500" : "text-gray-400",
                        )}
                      >
                        {mdLen}/{META_DESC_MAX}
                      </span>
                    </label>
                    <textarea
                      value={seoMetaDescription[lang]}
                      onChange={(e) =>
                        setSeoMetaDescription((p) => ({
                          ...p,
                          [lang]: e.target.value,
                        }))
                      }
                      rows={3}
                      maxLength={META_DESC_MAX + 40}
                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                    />
                  </div>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs dark:border-gray-600 dark:bg-gray-900/60">
                    <p className="mb-1 font-medium text-blue-700 dark:text-blue-400">
                      Google önizləmə
                    </p>
                    <p className="truncate text-blue-800 dark:text-blue-300">
                      {seoMetaTitle[lang] || title[lang] || "Başlıq"}
                    </p>
                    <p className="truncate text-emerald-800 dark:text-emerald-400">
                      {previewUrl.replace(/^https?:\/\//, "")}
                    </p>
                    <p className="line-clamp-2 text-gray-600 dark:text-gray-400">
                      {seoMetaDescription[lang] || excerpt[lang] || "Təsvir…"}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Şəkil
                </h2>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setCoverDrag(true);
                  }}
                  onDragLeave={() => setCoverDrag(false)}
                  onDrop={onCoverDrop}
                  className={cn(
                    "mb-3 flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center text-sm transition-colors",
                    coverDrag
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
                      : "border-gray-300 dark:border-gray-600",
                  )}
                >
                  <p className="text-gray-600 dark:text-gray-300">
                    Örtük şəklini buraya sürüyün və ya seçin
                  </p>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml"
                    onChange={onCoverFile}
                    className="mt-3 block w-full text-xs"
                  />
                  <button
                    type="button"
                    className="mt-2 rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-600"
                    onClick={() => setCoverLibraryOpen(true)}
                  >
                    Kitabxanadan seç
                  </button>
                </div>
                <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300">
                  və ya URL
                </label>
                <input
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://… və ya /api/uploads/…"
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                />
                <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-600 dark:bg-gray-900">
                  {coverImage ? (
                    <Image
                      src={coverImage}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                      sizes="(max-width: 768px) 100vw, 360px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-500">
                      16:9 önizləmə
                    </div>
                  )}
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Kateqoriyalar (teqlər)
                </h2>
                <input
                  value={tagQuery}
                  onChange={(e) => setTagQuery(e.target.value)}
                  placeholder="Teq axtar…"
                  className="mb-2 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                />
                <div className="mb-3 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-gray-100 p-2 dark:border-gray-700">
                  {filteredTags.map((t) => (
                    <label
                      key={t}
                      className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(t)}
                        onChange={() => toggleTag(t)}
                      />
                      {t}
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addNewTag();
                      }
                    }}
                    placeholder="Yeni teq"
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={addNewTag}
                    className="shrink-0 rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-900 hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600"
                  >
                    + Əlavə et
                  </button>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Əlavə
                </h2>
                <label className="mb-2 block text-xs font-medium text-gray-600 dark:text-gray-300">
                  Kateqoriya (SEO JSON)
                </label>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mb-3 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                />
                <label className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  Xüsusi (featured)
                </label>
              </section>
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
}
