/**
 * @file MediaCard.tsx
 * @description Single media tile: `next/image` thumbnail, hover overlay, selection checkbox, lazy viewport observer.
 *
 * WHY: Grid performance relies on intersection-observer lazy mounts + image optimization.
 * HOW: `ref` + `IO` toggles `showImage`; selected state draws ring + checked box.
 * ALTERNATIVES: Native `loading=lazy"` only (rejected: need stagger + IO control).
 *
 * @dependencies next/image, react
 * @sideEffects IntersectionObserver
 */

"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaFilePdf, FaSearch } from "react-icons/fa";

import { cn } from "@/lib/cn";
import type { MediaFileDTO } from "@/lib/types/media";

function isRasterImage(mime: string): boolean {
  return (
    mime.startsWith("image/") &&
    mime !== "image/svg+xml"
  );
}

export function MediaCard({
  item,
  selected,
  onToggleSelect,
  onOpen,
}: {
  item: MediaFileDTO;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
      },
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showThumb = visible && isRasterImage(item.mimeType);

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(item.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(item.id);
        }
      }}
      className={cn(
        "group relative aspect-square cursor-pointer overflow-hidden rounded-xl border bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-primary dark:bg-gray-800",
        selected ? "border-blue-500 ring-2 ring-blue-400" : "border-gray-200 dark:border-gray-700",
      )}
    >
      {showThumb ? (
        <Image
          src={item.publicUrl}
          alt={item.altText ?? item.filename}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
        />
      ) : item.mimeType === "application/pdf" ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-red-600">
          <FaFilePdf className="text-4xl" />
          <span className="px-2 text-center text-xs font-medium text-gray-700 dark:text-gray-200">
            PDF
          </span>
        </div>
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm text-muted">
          {item.mimeType === "image/svg+xml" ? "SVG" : "Şəkil"}
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="absolute left-2 top-2 z-10">
        <button
          type="button"
          aria-pressed={selected}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect(item.id);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          className={cn(
            "pointer-events-auto flex h-8 w-8 items-center justify-center rounded-md border bg-white/90 text-sm shadow dark:bg-gray-900/90",
            selected ? "border-blue-500 text-blue-600" : "border-gray-300 dark:border-gray-600",
          )}
        >
          {selected ? "✓" : ""}
        </button>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpen(item.id);
        }}
        className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-md border border-white/40 bg-black/40 text-white opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100"
        aria-label="Önizləmə"
      >
        <FaSearch className="text-sm" />
      </button>
    </div>
  );
}
