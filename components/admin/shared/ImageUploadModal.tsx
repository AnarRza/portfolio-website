/**
 * @file ImageUploadModal.tsx
 * @description Reusable admin modal: tab “Yüklə” (multipart → `/api/admin/media`) vs “Kitabxanadan seç” (mini picker).
 *
 * WHY: Blog / testimonials / case studies need the same UX without duplicating FormData + list fetch logic.
 * HOW: `Modal` shell + local tab state; upload uses `XMLHttpRequest` for progress (optional future UI).
 * ALTERNATIVES: Only legacy `/api/admin/upload` (rejected: does not populate Media Library).
 *
 * @dependencies @/components/ui/modal, @/components/admin/media/MediaLibraryPicker
 * @sideEffects POST `/api/admin/media`, credentials included
 */

"use client";

import { useParams } from "next/navigation";
import { useCallback, useState } from "react";

import { MediaLibraryPicker } from "@/components/admin/media/MediaLibraryPicker";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ToastProvider";
import { cn } from "@/lib/cn";
import type { MediaFolderDto } from "@/lib/types/media";
import {
  adminErrorToastPayload,
  adminErrorToastPayloadWithSession,
  mapMediaUploadApiError,
  validateClientMediaFile,
} from "@/lib/utils/admin-errors";

type Tab = "upload" | "library";

export function ImageUploadModal({
  open,
  onClose,
  onSelect,
  folder,
  title = "Şəkil seç",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  folder: MediaFolderDto;
  title?: string;
}) {
  const params = useParams();
  const locale = typeof params?.locale === "string" ? params.locale : "az";
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("upload");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onPickLibrary = useCallback(
    (url: string) => {
      onSelect(url);
      onClose();
    },
    [onClose, onSelect],
  );

  const onFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    setErr(null);
    const pre = validateClientMediaFile(file);
    if (pre) {
      setErr(`${pre.title}\n${pre.description}\n\n${pre.help}`);
      toast(adminErrorToastPayload(pre), "error");
      setBusy(false);
      return;
    }
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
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
      if (!res.ok || !j.data?.publicUrl) {
        const raw =
          typeof j.message === "string"
            ? j.message
            : typeof j.error === "string"
              ? j.error
              : "Upload failed";
        const block = mapMediaUploadApiError(raw, { httpStatus: res.status, file });
        setErr(`${block.title}\n${block.description}\n\n${block.help}`);
        toast(adminErrorToastPayloadWithSession(block, { httpStatus: res.status, locale }), "error");
        return;
      }
      onSelect(j.data.publicUrl);
      onClose();
    } catch {
      const block = mapMediaUploadApiError("Network error", { file });
      setErr(`${block.title}\n${block.description}\n\n${block.help}`);
      toast(adminErrorToastPayload(block), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description="Serverdə Media Library qaydalarına uyğun yükləmə."
      className="max-w-lg"
      footer={
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Bağla
        </Button>
      }
    >
      <div className="flex gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-900/60">
        <button
          type="button"
          className={cn(
            "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            tab === "upload"
              ? "bg-white text-primary shadow-sm dark:bg-gray-800"
              : "text-gray-600 hover:bg-white/60 dark:text-gray-300",
          )}
          onClick={() => setTab("upload")}
        >
          Yüklə
        </button>
        <button
          type="button"
          className={cn(
            "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            tab === "library"
              ? "bg-white text-primary shadow-sm dark:bg-gray-800"
              : "text-gray-600 hover:bg-white/60 dark:text-gray-300",
          )}
          onClick={() => setTab("library")}
        >
          Kitabxanadan seç
        </button>
      </div>

      {tab === "upload" ? (
        <div className="mt-4 space-y-3">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif"
            disabled={busy}
            onChange={(e) => {
              void onFile(e.target.files);
              e.target.value = "";
            }}
            className="w-full text-sm"
          />
          {err ? (
            <p className="whitespace-pre-line text-sm text-red-600">{err}</p>
          ) : null}
          {busy ? <p className="text-sm text-muted">Yüklənir…</p> : null}
        </div>
      ) : (
        <div className="mt-4">
          <MediaLibraryPicker defaultFolder={folder} onPick={(url) => onPickLibrary(url)} />
        </div>
      )}
    </Modal>
  );
}
