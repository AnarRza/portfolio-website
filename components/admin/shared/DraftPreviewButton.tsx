"use client";

import { useLocale } from "next-intl";
import { useCallback, useState } from "react";

export type DraftPreviewButtonProps = {
  section: string;
  /** Path after locale, e.g. `/about`. Home uses `""`. */
  path?: string;
  getPayload: () => unknown;
  disabled?: boolean;
  onTokenIssued?: (token: string) => void;
  className?: string;
};

/**
 * Admin-only: POST draft to server memory, then open public URL with `?preview=<token>` in a new tab.
 */
export default function DraftPreviewButton({
  section,
  path = "",
  getPayload,
  disabled = false,
  onTokenIssued,
  className = "",
}: DraftPreviewButtonProps) {
  const locale = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openPreview = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/preview", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data: getPayload() }),
      });
      if (!res.ok) {
        setError("Önizləmə yaradılmadı");
        return;
      }
      const j = (await res.json()) as { token?: string };
      if (typeof j.token !== "string" || j.token.length === 0) {
        setError("Token alınmadı");
        return;
      }
      onTokenIssued?.(j.token);
      const base = `/${locale}${path}?preview=${encodeURIComponent(j.token)}`;
      const hash =
        section.length > 0 ? `#${encodeURIComponent(section)}` : "";
      window.open(`${base}${hash}`, "_blank", "noopener,noreferrer");
    } catch {
      setError("Şəbəkə xətası");
    } finally {
      setLoading(false);
    }
  }, [getPayload, locale, onTokenIssued, path, section]);

  return (
    <div className={`inline-flex flex-col items-start gap-0.5 ${className}`}>
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => void openPreview()}
        className="rounded-lg border border-violet-300 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-900 disabled:opacity-50 dark:border-violet-700 dark:bg-violet-950/60 dark:text-violet-100"
      >
        {loading ? "Önizləmə…" : "👁 Önizlə"}
      </button>
      {error ? (
        <span className="text-[10px] font-medium text-red-600 dark:text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
