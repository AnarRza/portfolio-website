"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  PREVIEW_MESSAGE_SOURCE,
  type PreviewChildToParent,
  type PreviewParentToChild,
} from "@/lib/preview/post-message";

export const PREVIEW_DEVICE_WIDTH = {
  mobile: 375,
  tablet: 768,
  desktop: 1280,
  wide: 1920,
} as const;

export type PreviewDeviceKey = keyof typeof PREVIEW_DEVICE_WIDTH;

type PreviewFrameProps = {
  src: string;
  section: string;
  device: PreviewDeviceKey;
  isSyncing: boolean;
  scrollSync: boolean;
  className?: string;
};

const FRAME_HEIGHT = 720;
const MAX_OUTER_W = 960;

export default function PreviewFrame({
  src,
  section,
  device,
  isSyncing,
  scrollSync,
  className = "",
}: PreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [iframeScrollY, setIframeScrollY] = useState(0);
  const deviceW = PREVIEW_DEVICE_WIDTH[device];

  const postToIframe = useCallback(
    (msg: PreviewParentToChild) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(msg, window.location.origin);
    },
    [],
  );

  useEffect(() => {
    setReady(false);
  }, [src]);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const d = ev.data as PreviewChildToParent;
      if (!d || typeof d !== "object" || d.source !== PREVIEW_MESSAGE_SOURCE)
        return;
      if (d.type === "READY") {
        setReady(true);
        postToIframe({
          type: "HIGHLIGHT_SECTION",
          section,
          source: PREVIEW_MESSAGE_SOURCE,
        });
      }
      if (d.type === "SCROLL_POSITION" && scrollSync) {
        setIframeScrollY(d.y);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [postToIframe, section, scrollSync]);

  useEffect(() => {
    if (!ready) return;
    postToIframe({
      type: "HIGHLIGHT_SECTION",
      section,
      source: PREVIEW_MESSAGE_SOURCE,
    });
  }, [device, postToIframe, ready, section]);

  const scale = Math.min(1, MAX_OUTER_W / deviceW);

  return (
    <div
      className={`relative flex flex-col ${className}`}
      style={{ maxWidth: MAX_OUTER_W }}
    >
      {scrollSync ? (
        <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">
          Scroll: {Math.round(iframeScrollY)}px
        </p>
      ) : null}
      <div
        className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-inner dark:border-zinc-700 dark:bg-zinc-900"
        style={{
          width: Math.min(deviceW * scale, MAX_OUTER_W),
          height: FRAME_HEIGHT * scale,
        }}
      >
        {!ready ? (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-200/90 text-sm text-zinc-600 motion-safe:animate-pulse dark:bg-zinc-800/90 dark:text-zinc-300"
            aria-busy
          >
            Önizləmə yüklənir…
          </div>
        ) : null}
        {isSyncing ? (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/25 text-sm font-medium text-white backdrop-blur-[2px] motion-safe:animate-pulse"
            aria-live="polite"
          >
            Yenilənir…
          </div>
        ) : null}
        <div
          className="origin-top-left"
          style={{
            width: deviceW,
            height: FRAME_HEIGHT,
            transform: `scale(${scale})`,
          }}
        >
          <iframe
            ref={iframeRef}
            key={src}
            title="Canlı önizləmə"
            src={src}
            className="block size-full bg-white dark:bg-zinc-950"
            sandbox="allow-scripts allow-same-origin allow-forms"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
