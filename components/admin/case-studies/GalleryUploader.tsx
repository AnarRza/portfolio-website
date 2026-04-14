/**
 * @file GalleryUploader.tsx
 * @description Multi-image upload to `/api/admin/upload` with drag-reorder for gallery URLs.
 *
 * WHY: Case studies store ordered `galleryImages` string URLs in Prisma.
 * HOW: `SortableList` over URLs; add via file input + FormData upload.
 * ALTERNATIVES: Dedicated media picker modal (rejected: blog cover pattern is enough).
 *
 * @dependencies @/components/admin/shared/SortableList, @/components/ToastProvider
 * @sideEffects network upload
 */

"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import { ImageUploadModal } from "@/components/admin/shared/ImageUploadModal";
import SortableList from "@/components/admin/shared/SortableList";
import { useToast } from "@/components/ToastProvider";
import {
  adminErrorToastPayload,
  adminErrorToastPayloadWithSession,
  mapMediaUploadApiError,
  validateClientMediaFile,
} from "@/lib/utils/admin-errors";

type Props = {
  value: string[];
  onChange: (urls: string[]) => void;
  disabled?: boolean;
};

export function GalleryUploader({ value, onChange, disabled }: Props) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const uploadFiles = useCallback(
    async (files: FileList | null) => {
      if (!files?.length || disabled) return;
      setBusy(true);
      try {
        const next = [...value];
        for (const file of Array.from(files)) {
          if (!file.type.startsWith("image/")) continue;
          const pre = validateClientMediaFile(file);
          if (pre) {
            toast(adminErrorToastPayload(pre), "error");
            continue;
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
                adminErrorToastPayloadWithSession(block, { httpStatus: res.status, locale }),
                "error",
              );
              continue;
            }
            next.push(url);
          } catch {
            toast(
              adminErrorToastPayload(mapMediaUploadApiError("Network error", { file })),
              "error",
            );
          }
        }
        onChange(next);
        toast("Qalereya yeniləndi", "success");
      } finally {
        setBusy(false);
      }
    },
    [disabled, locale, onChange, toast, value],
  );

  return (
    <div className="space-y-3">
      <ImageUploadModal
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        folder="CASE_STUDIES"
        title="Qalereya — kitabxana"
        onSelect={(url) => {
          onChange([...value, url]);
          setLibraryOpen(false);
          toast("Şəkil əlavə olundu", "success");
        }}
      />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        disabled={disabled || busy}
        onChange={(e) => {
          void uploadFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled || busy}
          onClick={() => inputRef.current?.click()}
          className="min-w-0 flex-1 rounded-lg border-2 border-dashed border-gray-300 py-3 text-sm text-gray-600 hover:border-primary dark:border-gray-600"
        >
          {busy ? "Yüklənir…" : "Şəkil seç (çoxlu)"}
        </button>
        <button
          type="button"
          disabled={disabled || busy}
          onClick={() => setLibraryOpen(true)}
          className="rounded-lg border border-gray-300 px-3 py-3 text-sm dark:border-gray-600"
        >
          Kitabxana
        </button>
      </div>
      <SortableList<string>
        items={value}
        onChange={onChange}
        keyExtractor={(u, i) => `${i}-${u.slice(0, 24)}`}
        createItem={() => ""}
        addLabel="Boş URL (manual)"
        renderItem={(url, i) =>
          url ? (
            <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-lg border border-border">
              <Image src={url} alt="" fill className="object-cover" unoptimized />
            </div>
          ) : (
            <input
              className="w-full rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800"
              placeholder="https://…"
              value={url}
              disabled={disabled}
              onChange={(e) =>
                onChange(value.map((v, j) => (j === i ? e.target.value : v)))
              }
            />
          )
        }
      />
    </div>
  );
}
