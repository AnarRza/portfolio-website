"use client";

import { useLocale } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";

export type UsePreviewOptions = {
  /** Path after locale, e.g. `/about` for about page preview. Default: home (`""`). */
  path?: string;
};

/**
 * Debounced POST to `/api/preview` (admin-only). Returns iframe URL with `?preview=token`.
 */
export function usePreview(section: string, options?: UsePreviewOptions) {
  const locale = useLocale();
  const path = options?.path ?? "";
  const [previewToken, setPreviewToken] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncPreview = useCallback(
    (data: unknown) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void (async () => {
          setIsSyncing(true);
          try {
            const res = await fetch("/api/preview", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ section, data }),
            });
            if (!res.ok) return;
            const j = (await res.json()) as { token?: string };
            if (typeof j.token === "string") setPreviewToken(j.token);
          } finally {
            setIsSyncing(false);
          }
        })();
      }, 500);
    },
    [section],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const previewUrl =
    previewToken !== null
      ? `/${locale}${path}?preview=${encodeURIComponent(previewToken)}#${encodeURIComponent(section)}`
      : `/${locale}${path}#${encodeURIComponent(section)}`;

  return { previewUrl, syncPreview, isSyncing, previewToken };
}
