/**
 * @file MediaLibraryPicker.tsx
 * @description Compact picker grid for `ImageUploadModal`: search + folder filter + “load more” pagination.
 *
 * WHY: Reuses the same list API as the full library without mounting the heavy admin page.
 * HOW: `useEffect` refetches when folder/search changes; “Daha çox” appends using `nextCursor` from API.
 * ALTERNATIVES: Embed full `MediaClient` (rejected: too heavy for a modal).
 *
 * @dependencies next/image, react
 * @sideEffects fetch
 */

"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { AdminErrorState } from "@/components/admin/shared/AdminErrorState";
import { useToast } from "@/components/ToastProvider";
import type { MediaFileDTO, MediaFolderDto } from "@/lib/types/media";
import {
  adminErrorToastPayloadWithSession,
  mapDataFetchApiError,
} from "@/lib/utils/admin-errors";

export function MediaLibraryPicker({
  defaultFolder,
  onPick,
}: {
  defaultFolder: MediaFolderDto;
  onPick: (url: string, file: MediaFileDTO) => void;
}) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const [folder, setFolder] = useState<MediaFolderDto | "ALL">(defaultFolder);
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<MediaFileDTO[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<{ title: string; description: string } | null>(
    null,
  );

  const fetchList = useCallback(
    async (mode: "reset" | "more", cursor?: string | null) => {
      const isMore = mode === "more";
      if (isMore) setLoadingMore(true);
      else setLoading(true);
      try {
        const p = new URLSearchParams();
        if (folder !== "ALL") p.set("folder", folder);
        if (search.trim()) p.set("search", search.trim());
        p.set("limit", "18");
        if (isMore && cursor) p.set("cursor", cursor);
        const res = await fetch(`/api/admin/media?${p}`, { credentials: "include" });
        const j = (await res.json()) as {
          data?: MediaFileDTO[];
          nextCursor?: string | null;
          hasMore?: boolean;
          error?: string;
        };
        if (!res.ok) {
          const b = mapDataFetchApiError(j.error, res.status);
          setLoadError({ title: b.title, description: `${b.description}\n\n${b.help}` });
          toast(adminErrorToastPayloadWithSession(b, { httpStatus: res.status, locale }), "error");
          return;
        }
        setLoadError(null);
        const chunk = j.data ?? [];
        if (isMore) {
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
    [folder, search, toast, locale],
  );

  useEffect(() => {
    void fetchList("reset");
  }, [fetchList]);

  return (
    <div className="flex max-h-[55vh] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Axtar…"
          className="min-w-[140px] flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
        />
        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value as MediaFolderDto | "ALL")}
          className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
        >
          <option value="ALL">Hamısı</option>
          <option value="BLOG">Blog</option>
          <option value="TESTIMONIALS">Rəylər</option>
          <option value="CASE_STUDIES">Case</option>
          <option value="ABOUT">About</option>
          <option value="GENERAL">Ümumi</option>
        </select>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-2 overflow-y-auto pr-1">
        {loadError && !loading && items.length === 0 ? (
          <div className="col-span-3">
            <AdminErrorState
              title={loadError.title}
              description={loadError.description}
              action={{
                label: "Yenidən cəhd et",
                onClick: () => {
                  setLoadError(null);
                  void fetchList("reset");
                },
              }}
            />
          </div>
        ) : null}
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => onPick(it.publicUrl, it)}
            className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800"
          >
            {it.mimeType.startsWith("image/") && it.mimeType !== "image/svg+xml" ? (
              <Image src={it.publicUrl} alt="" fill className="object-cover" sizes="120px" />
            ) : (
              <span className="text-xs text-muted">Fayl</span>
            )}
            <div className="absolute inset-x-0 bottom-0 truncate bg-black/50 px-1 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
              {it.filename}
            </div>
          </button>
        ))}
      </div>
      {loading && items.length === 0 ? (
        <p className="text-center text-sm text-muted">Yüklənir…</p>
      ) : items.length === 0 ? (
        <p className="text-center text-sm text-muted">Boşdur</p>
      ) : null}
      {hasMore ? (
        <button
          type="button"
          disabled={loadingMore}
          onClick={() => void fetchList("more", nextCursor)}
          className="rounded-lg border border-gray-300 py-1.5 text-sm dark:border-gray-600"
        >
          {loadingMore ? "…" : "Daha çox"}
        </button>
      ) : null}
    </div>
  );
}
