/**
 * @file MediaSlideOver.tsx
 * @description 520px right slide-over: preview, metadata, URL copy, alt text + folder edits, usage links, delete.
 *
 * WHY: Matches testimonials-style deep inspection without leaving the library route.
 * HOW: `GET /api/admin/media/:id` on open; `PATCH` on blur / folder change; `DELETE` with confirm.
 * ALTERNATIVES: Full-page `/media/[id]` (rejected: slower context switch).
 *
 * @dependencies next/image, next/link, react
 * @sideEffects fetch PATCH/DELETE, clipboard write
 */

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaFilePdf } from "react-icons/fa";

import { useToast } from "@/components/ToastProvider";
import type { MediaFileDTO, MediaFolderDto, MediaUsageLink } from "@/lib/types/media";
import {
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
  mapFormSaveApiError,
} from "@/lib/utils/admin-errors";

const FOLDERS: MediaFolderDto[] = [
  "BLOG",
  "TESTIMONIALS",
  "CASE_STUDIES",
  "ABOUT",
  "GENERAL",
];

function isRaster(mime: string): boolean {
  return mime.startsWith("image/") && mime !== "image/svg+xml";
}

export function MediaSlideOver({
  open,
  mediaId,
  locale,
  onClose,
  onDeleted,
  onUpdated,
}: {
  open: boolean;
  mediaId: string | null;
  locale: string;
  onClose: () => void;
  onDeleted: (id: string) => void;
  onUpdated: (file: MediaFileDTO) => void;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<MediaFileDTO | null>(null);
  const [usage, setUsage] = useState<MediaUsageLink[]>([]);
  const [altDraft, setAltDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!mediaId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media/${mediaId}`, { credentials: "include" });
      const j = (await res.json()) as {
        data?: MediaFileDTO;
        usage?: MediaUsageLink[];
        error?: string;
      };
      if (!res.ok || !j.data) {
        const b = mapDataFetchApiError(j.error, res.status);
        toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
        return;
      }
      setFile(j.data);
      setUsage(j.usage ?? []);
      setAltDraft(j.data.altText ?? "");
    } finally {
      setLoading(false);
    }
  }, [locale, mediaId, toast]);

  useEffect(() => {
    if (open && mediaId) void load();
    if (!open) {
      setFile(null);
      setUsage([]);
      setAltDraft("");
    }
  }, [open, mediaId, load]);

  const saveAlt = async () => {
    if (!file) return;
    const trimmed = altDraft.trim();
    const nextVal = trimmed.length ? trimmed : null;
    if ((file.altText ?? "") === (nextVal ?? "")) return;
    const res = await fetch(`/api/admin/media/${file.id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ altText: nextVal }),
    });
    const j = (await res.json()) as { data?: MediaFileDTO; error?: string };
    if (!res.ok || !j.data) {
      const b = mapFormSaveApiError(j.error ?? "Server error", { httpStatus: res.status });
      toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
      return;
    }
    setFile(j.data);
    onUpdated(j.data);
    toast("Alt mətn saxlanıldı", "success");
  };

  const onFolder = async (folder: MediaFolderDto) => {
    if (!file || file.folder === folder) return;
    const res = await fetch(`/api/admin/media/${file.id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });
    const j = (await res.json()) as { data?: MediaFileDTO; error?: string };
    if (!res.ok || !j.data) {
      const b = mapFormSaveApiError(j.error ?? "Server error", { httpStatus: res.status });
      toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
      return;
    }
    setFile(j.data);
    onUpdated(j.data);
    toast("Qovluq yeniləndi", "success");
  };

  const copyUrl = async () => {
    if (!file?.publicUrl) return;
    try {
      await navigator.clipboard.writeText(file.publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      toast("URL kopyalandı", "success");
    } catch {
      toast("Kopyalama alınmadı", "error");
    }
  };

  const remove = async () => {
    if (!file) return;
    if (!window.confirm("Bu faylı silmək istədiyinizə əminsiniz?")) return;
    const res = await fetch(`/api/admin/media/${file.id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      const b = mapFormSaveApiError(j.error ?? "Server error", { httpStatus: res.status });
      toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
      return;
    }
    toast("Silindi", "success");
    onDeleted(file.id);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="presentation">
      <button
        type="button"
        className="h-full flex-1 cursor-default bg-transparent"
        aria-label="Bağla"
        onClick={onClose}
      />
      <aside className="flex h-full w-full max-w-[520px] flex-col border-l border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Fayl</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {loading || !file ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-48 rounded-lg bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-800" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                {isRaster(file.mimeType) ? (
                  <Image
                    src={file.publicUrl}
                    alt={file.altText ?? file.filename}
                    fill
                    className="object-contain"
                    sizes="520px"
                    priority
                  />
                ) : file.mimeType === "application/pdf" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-red-600">
                    <FaFilePdf className="text-6xl" />
                    <span className="text-sm font-medium">PDF faylı</span>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted">
                    {file.mimeType}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-gray-500">Fayl adı</label>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{file.filename}</p>
              </div>

              <div>
                <label className="text-xs text-gray-500">Alt mətn (SEO)</label>
                <input
                  value={altDraft}
                  onChange={(e) => setAltDraft(e.target.value)}
                  onBlur={() => void saveAlt()}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500">Qovluq</label>
                <select
                  value={file.folder}
                  onChange={(e) => void onFolder(e.target.value as MediaFolderDto)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
                >
                  {FOLDERS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-xs text-gray-500">Ölçü</span>
                  <p className="font-medium">{file.size} bytes</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Tip</span>
                  <p className="font-medium break-all">{file.mimeType}</p>
                </div>
                {file.width && file.height ? (
                  <div className="col-span-2">
                    <span className="text-xs text-gray-500">Piksel</span>
                    <p className="font-medium">
                      {file.width}×{file.height}px
                    </p>
                  </div>
                ) : null}
                <div className="col-span-2">
                  <span className="text-xs text-gray-500">Yaradılıb</span>
                  <p className="font-medium">{new Date(file.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500">URL</label>
                <div className="mt-1 flex gap-2">
                  <input
                    readOnly
                    value={file.publicUrl}
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 px-2 py-1.5 text-xs dark:border-gray-600 dark:bg-gray-800"
                  />
                  <button
                    type="button"
                    onClick={() => void copyUrl()}
                    className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {copied ? "✓" : "Kopyala"}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-xs text-gray-500">İstifadə olunur</span>
                {usage.length === 0 ? (
                  <p className="mt-1 text-sm text-muted">Heç bir qeyd yoxdur</p>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm">
                    {usage.map((u) => (
                      <li key={u.token}>
                        {u.hrefPath ? (
                          <Link
                            href={`/${locale}${u.hrefPath}`}
                            className="text-primary underline"
                          >
                            {u.label}
                          </Link>
                        ) : (
                          <span>{u.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => void remove()}
                className="w-full rounded-lg bg-red-600 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Sil
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
