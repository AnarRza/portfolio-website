/**
 * @file MediaClient.tsx
 * @description Client shell for `/admin/media`: filters, uploads w/ XHR progress, grid/list, selection, slide-over, infinite scroll.
 *
 * WHY: Keeps the route server-light while preserving responsive admin UX (toasts, optimistic-ish prepend).
 * HOW: URLSearchParams → `/api/admin/media`; uploads via `XMLHttpRequest` for `upload.onprogress`; `IO` sentinel loads next cursor page.
 * ALTERNATIVES: React Query (rejected: not yet a project-wide dependency).
 *
 * @dependencies framer-motion, react
 * @sideEffects network, localStorage view mode, confirm() on bulk delete
 */

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaList, FaTh, FaPhotoVideo } from "react-icons/fa";

import AdminLayout from "@/components/layout/AdminLayout";
import { BulkActionBar } from "@/components/admin/media/BulkActionBar";
import { FolderTabs } from "@/components/admin/media/FolderTabs";
import {
  MediaFilters,
  type MediaSortBy,
  type MediaSortDir,
  type MediaTypeFilter,
} from "@/components/admin/media/MediaFilters";
import { MediaGrid } from "@/components/admin/media/MediaGrid";
import { MediaList } from "@/components/admin/media/MediaList";
import { MediaSlideOver } from "@/components/admin/media/MediaSlideOver";
import { MediaStatBar } from "@/components/admin/media/MediaStatBar";
import { MediaUploadZone } from "@/components/admin/media/MediaUploadZone";
import { UploadProgress } from "@/components/admin/media/UploadProgress";
import { AdminErrorState } from "@/components/admin/shared/AdminErrorState";
import { useToast } from "@/components/ToastProvider";
import type { MediaFileDTO, MediaFolderDto, MediaStatsPayload } from "@/lib/types/media";
import {
  adminErrorToastPayload,
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
  mapMediaUploadApiError,
  validateClientMediaFile,
} from "@/lib/utils/admin-errors";

const VIEW_KEY = "admin-media-view";

type ViewMode = "grid" | "list";

class MediaUploadClientError extends Error {
  readonly httpStatus: number;
  constructor(httpStatus: number, message: string) {
    super(message);
    this.httpStatus = httpStatus;
    this.name = "MediaUploadClientError";
  }
}

function uploadXhr(
  file: File,
  folder: MediaFolderDto,
  onProgress: (pct: number) => void,
): Promise<MediaFileDTO> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.withCredentials = true;
    xhr.responseType = "json";
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        onProgress(Math.round((ev.loaded / Math.max(ev.total, 1)) * 100));
      }
    };
    xhr.onload = () => {
      const status = xhr.status;
      const body = xhr.response as
        | { data?: MediaFileDTO; error?: string; message?: string; existing?: { publicUrl?: string } }
        | undefined;
      if (status === 201 && body?.data) {
        resolve(body.data);
        return;
      }
      if (status === 409) {
        reject(
          new MediaUploadClientError(
            status,
            typeof body?.message === "string"
              ? body.message
              : "Bu fayl artıq kitabxanada mövcuddur",
          ),
        );
        return;
      }
      const msg =
        typeof body?.message === "string"
          ? body.message
          : typeof body?.error === "string"
            ? body.error
            : "Upload failed";
      reject(new MediaUploadClientError(status, msg));
    };
    xhr.onerror = () => reject(new MediaUploadClientError(0, "Network error"));
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    xhr.send(fd);
  });
}

export default function MediaClient({
  locale,
  initialStats,
  initialItems,
  initialNextCursor,
  initialHasMore,
}: {
  locale: string;
  initialStats: MediaStatsPayload;
  initialItems: MediaFileDTO[];
  initialNextCursor: string | null;
  initialHasMore: boolean;
}) {
  const { toast } = useToast();
  const [stats, setStats] = useState(initialStats);
  const [items, setItems] = useState(initialItems);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [folderTab, setFolderTab] = useState<MediaFolderDto | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [type, setType] = useState<MediaTypeFilter>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<MediaSortBy>("createdAt");
  const [sortDir, setSortDir] = useState<MediaSortDir>("desc");
  const [view, setView] = useState<ViewMode>("grid");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [slideId, setSlideId] = useState<string | null>(null);
  const [uploads, setUploads] = useState<
    { key: string; name: string; percent: number; error?: string | null }[]
  >([]);
  const [listFetchError, setListFetchError] = useState<{
    title: string;
    description: string;
  } | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 320);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    try {
      const v = localStorage.getItem(VIEW_KEY);
      if (v === "grid" || v === "list") setView(v);
    } catch {
      /* ignore */
    }
  }, []);

  const setViewPersist = (v: ViewMode) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* ignore */
    }
  };

  const effectiveFolder = folderTab === "ALL" ? undefined : folderTab;
  const uploadFolder: MediaFolderDto =
    folderTab === "ALL" ? "GENERAL" : folderTab;

  const listParams = useMemo(() => {
    const p = new URLSearchParams();
    p.set("limit", "24");
    p.set("sortBy", sortBy);
    p.set("sortDir", sortDir);
    if (effectiveFolder) p.set("folder", effectiveFolder);
    if (type) p.set("type", type);
    if (debouncedSearch) p.set("search", debouncedSearch);
    if (dateFrom) p.set("dateFrom", new Date(dateFrom).toISOString());
    if (dateTo) {
      const d = new Date(dateTo);
      d.setHours(23, 59, 59, 999);
      p.set("dateTo", d.toISOString());
    }
    return p;
  }, [effectiveFolder, type, debouncedSearch, dateFrom, dateTo, sortBy, sortDir]);

  const refreshStats = useCallback(async () => {
    const res = await fetch("/api/admin/media/stats", { credentials: "include" });
    if (!res.ok) return;
    const j = (await res.json()) as MediaStatsPayload;
    setStats(j);
  }, []);

  const fetchPage = useCallback(
    async (mode: "reset" | "more", cursor?: string | null) => {
      if (mode === "more") setLoadingMore(true);
      else setLoading(true);
      try {
        const p = new URLSearchParams(listParams);
        if (mode === "more" && cursor) p.set("cursor", cursor);
        const res = await fetch(`/api/admin/media?${p}`, { credentials: "include" });
        const j = (await res.json()) as {
          data?: MediaFileDTO[];
          nextCursor?: string | null;
          hasMore?: boolean;
          error?: string;
        };
        if (!res.ok) {
          const b = mapDataFetchApiError(j.error, res.status);
          setListFetchError({ title: b.title, description: `${b.description}\n\n${b.help}` });
          if (mode === "reset") {
            setItems([]);
            setNextCursor(null);
            setHasMore(false);
          }
          toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
          return;
        }
        setListFetchError(null);
        const chunk = j.data ?? [];
        if (mode === "more") {
          setItems((prev) => [...prev, ...chunk]);
        } else {
          setItems(chunk);
        }
        setNextCursor(j.nextCursor ?? null);
        setHasMore(!!j.hasMore);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [listParams, toast],
  );

  useEffect(() => {
    void fetchPage("reset");
  }, [fetchPage]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loadingMore) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        if (hit && nextCursor) void fetchPage("more", nextCursor);
      },
      { rootMargin: "240px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [fetchPage, hasMore, loadingMore, nextCursor]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const onFiles = async (files: FileList) => {
    const arr = Array.from(files);
    for (const file of arr) {
      const key = `${file.name}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setUploads((u) => [...u, { key, name: file.name, percent: 0, error: null }]);
      const pre = validateClientMediaFile(file);
      if (pre) {
        setUploads((u) =>
          u.map((row) =>
            row.key === key
              ? {
                  ...row,
                  error: `${pre.title}\n${pre.description}`,
                  percent: 0,
                }
              : row,
          ),
        );
        toast(adminErrorToastPayload(pre), "error");
        continue;
      }
      try {
        const dto = await uploadXhr(file, uploadFolder, (pct) => {
          setUploads((u) =>
            u.map((row) => (row.key === key ? { ...row, percent: pct } : row)),
          );
        });
        setItems((prev) => [dto, ...prev]);
        setUploads((u) => u.filter((row) => row.key !== key));
        void refreshStats();
        toast(`${file.name} yükləndi`, "success");
      } catch (e) {
        const status = e instanceof MediaUploadClientError ? e.httpStatus : 0;
        const raw = e instanceof Error ? e.message : "Upload failed";
        const block = mapMediaUploadApiError(raw, { httpStatus: status, file });
        setUploads((u) =>
          u.map((row) =>
            row.key === key
              ? { ...row, error: `${block.title}\n${block.description}`, percent: 0 }
              : row,
          ),
        );
        toast(adminErrorToastPayloadWithSession(block, { httpStatus: status, locale }), "error");
      }
    }
  };

  const bulkDelete = async () => {
    if (selected.size === 0) return;
    if (!window.confirm(`${selected.size} faylı silmək istədiyinizə əminsiniz?`)) return;
    const ids = [...selected];
    const res = await fetch("/api/admin/media/bulk", {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    if (!res.ok) {
      toast("Silinmədi", "error");
      return;
    }
    setItems((prev) => prev.filter((x) => !selected.has(x.id)));
    setSelected(new Set());
    void refreshStats();
    toast("Seçilənlər silindi", "success");
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FaPhotoVideo className="text-2xl text-primary" />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Media kitabxanası</h1>
          </div>
          <div className="flex gap-1 rounded-lg border border-gray-200 p-1 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setViewPersist("grid")}
              className={`rounded-md px-3 py-1.5 text-sm ${view === "grid" ? "bg-primary text-white" : "text-gray-600 dark:text-gray-300"}`}
            >
              <FaTh className="inline" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewPersist("list")}
              className={`rounded-md px-3 py-1.5 text-sm ${view === "list" ? "bg-primary text-white" : "text-gray-600 dark:text-gray-300"}`}
            >
              <FaList className="inline" /> Siyahı
            </button>
          </div>
        </div>

        <MediaStatBar stats={stats} />

        <BulkActionBar
          count={selected.size}
          onClear={() => setSelected(new Set())}
          onSelectAllVisible={() => setSelected(new Set(items.map((i) => i.id)))}
          onDelete={() => void bulkDelete()}
        />

        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="w-full shrink-0 space-y-4 lg:w-56">
            <FolderTabs active={folderTab} onChange={setFolderTab} stats={stats} />
            <MediaFilters
              search={search}
              onSearchChange={setSearch}
              type={type}
              onTypeChange={setType}
              dateFrom={dateFrom}
              dateTo={dateTo}
              onDateFrom={setDateFrom}
              onDateTo={setDateTo}
              sortBy={sortBy}
              sortDir={sortDir}
              onSortBy={setSortBy}
              onSortDir={setSortDir}
            />
          </aside>

          <section className="min-w-0 flex-1 space-y-4">
            <MediaUploadZone onFiles={(f) => void onFiles(f)} disabled={loading} />
            {uploads.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {uploads.map((u) => (
                  <div key={u.key} className="space-y-1">
                    <UploadProgress name={u.name} percent={u.percent} error={u.error} />
                    {u.error ? (
                      <button
                        type="button"
                        className="text-xs text-primary underline"
                        onClick={() =>
                          setUploads((list) => list.filter((x) => x.key !== u.key))
                        }
                      >
                        Bağla
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {listFetchError && items.length === 0 && !loading ? (
              <AdminErrorState
                title={listFetchError.title}
                description={listFetchError.description}
                action={{
                  label: "Yenidən cəhd et",
                  onClick: () => {
                    setListFetchError(null);
                    void fetchPage("reset");
                  },
                }}
              />
            ) : loading && items.length === 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800"
                  />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-gray-600 dark:border-gray-600 dark:bg-gray-900/40 dark:text-gray-300">
                Media kitabxanası boşdur. Yuxarıdakı zona ilə fayl yükləyin.
              </div>
            ) : view === "grid" ? (
              <MediaGrid
                items={items}
                selected={selected}
                onToggleSelect={toggleSelect}
                onOpen={(id) => setSlideId(id)}
              />
            ) : (
              <MediaList
                items={items}
                selected={selected}
                onToggleSelect={toggleSelect}
                onOpen={(id) => setSlideId(id)}
              />
            )}
            <div ref={sentinelRef} className="h-4" />
            {loadingMore ? (
              <p className="py-2 text-center text-sm text-muted">Daha çox yüklənir…</p>
            ) : null}
          </section>
        </div>
      </div>

      <MediaSlideOver
        open={!!slideId}
        mediaId={slideId}
        locale={locale}
        onClose={() => setSlideId(null)}
        onDeleted={(id) => {
          setItems((prev) => prev.filter((x) => x.id !== id));
          void refreshStats();
        }}
        onUpdated={(file) => {
          setItems((prev) => prev.map((x) => (x.id === file.id ? file : x)));
        }}
      />
    </AdminLayout>
  );
}
