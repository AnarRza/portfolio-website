/**
 * @file MediaUploadZone.tsx
 * @description Dashed drag-and-drop target + hidden file input; surfaces busy + “drop” hover state.
 *
 * WHY: Primary affordance for multi-file ingest on the media page.
 * HOW: `dragenter/over/leave` toggles `dragOver`; `drop` prevents default and calls `onFiles`.
 * ALTERNATIVES: Button-only upload (rejected: spec requires DnD).
 *
 * @dependencies react-icons, react
 * @sideEffects none
 */

"use client";

import { useCallback, useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";

import { cn } from "@/lib/cn";

export function MediaUploadZone({
  onFiles,
  disabled,
}: {
  onFiles: (files: FileList) => void;
  disabled?: boolean;
}) {
  const [over, setOver] = useState(false);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setOver(false);
      if (disabled) return;
      if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
    },
    [disabled, onFiles],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "relative rounded-xl border-2 border-dashed p-6 text-center transition-colors",
        over
          ? "border-primary bg-primary/5 text-primary"
          : "border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-900/40",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <FaCloudUploadAlt className="mx-auto mb-2 text-3xl text-gray-400" />
      <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
        {over ? "Buraxın" : "Faylları bura sürüyün və ya seçin"}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        JPG, PNG, WEBP, GIF, SVG, PDF · şəkil max 10MB · PDF max 50MB · GIF/SVG istisna olmaqla çox şəkil
        WebP-yə çevrilir · iPhone (.heic) əvvəlcə JPG/PNG-ə çevirin
      </p>
      <input
        type="file"
        multiple
        disabled={disabled}
        accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.avif,.pdf,image/*,application/pdf"
        className="absolute inset-0 cursor-pointer opacity-0"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
