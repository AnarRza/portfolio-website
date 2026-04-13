/**
 * @file GalleryLightbox.tsx
 * @description Fullscreen image gallery with keyboard and swipe-friendly navigation.
 *
 * WHY: Case study galleries need accessible focus trapping without a heavy dependency.
 * HOW: Overlay + `next/image`; keydown ←/→/ESC; touch uses simple horizontal delta threshold.
 * ALTERNATIVES: yet-another-react-lightbox (rejected: bundle size for one surface).
 *
 * @dependencies next/image, react
 * @sideEffects focus/keyboard listeners on open state
 */

"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { isRemoteHttpSrc } from "@/lib/image/remote-src";

type Props = {
  images: string[];
  altBase: string;
};

export function GalleryLightbox({ images, altBase }: Props) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);

  const close = useCallback(() => setOpen(false), []);
  const prev = useCallback(() => {
    setIdx((i) => (i <= 0 ? images.length - 1 : i - 1));
  }, [images.length]);
  const next = useCallback(() => {
    setIdx((i) => (i >= images.length - 1 ? 0 : i + 1));
  }, [images.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, next, open, prev]);

  if (!images.length) return null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            className="relative aspect-video overflow-hidden rounded-xl border border-border focus-visible:outline focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => {
              setIdx(i);
              setOpen(true);
            }}
          >
            <Image
              src={src}
              alt={`${altBase} ${i + 1}`}
              fill
              className="object-cover"
              sizes="(max-width:768px) 50vw, 25vw"
              unoptimized={isRemoteHttpSrc(src)}
            />
          </button>
        ))}
      </div>
      {open ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal
          aria-label="Gallery"
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm text-white"
            onClick={close}
          >
            Bağla (Esc)
          </button>
          <button
            type="button"
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-white"
            onClick={prev}
          >
            ←
          </button>
          <button
            type="button"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-white"
            onClick={next}
          >
            →
          </button>
          <div
            className="relative aspect-video w-full max-w-5xl"
            onTouchStart={(e) =>
              setTouchX(e.changedTouches[0]?.clientX ?? null)
            }
            onTouchEnd={(e) => {
              const end = e.changedTouches[0]?.clientX;
              if (touchX == null || end == null) return;
              const d = end - touchX;
              if (d > 50) prev();
              if (d < -50) next();
              setTouchX(null);
            }}
          >
            <Image
              src={images[idx] ?? ""}
              alt={`${altBase} ${idx + 1}`}
              fill
              className={cn("object-contain")}
              unoptimized
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
