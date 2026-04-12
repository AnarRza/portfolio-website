"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

import type { NewsletterPopupConfig } from "@/lib/marketing/default-home-data";

type L = { az?: string; en?: string; ru?: string };

const STORAGE_KEY = "newsletter_popup_dismiss_until";

function loc(o: L | undefined, locale: string): string {
  if (!o) return "";
  return o[locale as keyof L] ?? o.az ?? o.en ?? o.ru ?? "";
}

export default function NewsletterPopup({ config }: { config: NewsletterPopupConfig }) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  const shownRef = useRef(false);

  const dismiss = useCallback((persist: boolean) => {
    setOpen(false);
    if (persist) {
      const until = Date.now() + 7 * 24 * 60 * 60 * 1000;
      try {
        localStorage.setItem(STORAGE_KEY, String(until));
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => {
    if (!config?.enabled) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && Number(raw) > Date.now()) return;
    } catch {
      /* ignore */
    }

    const delay = typeof config.delayMs === "number" ? config.delayMs : 30000;
    const t = window.setTimeout(() => {
      if (!shownRef.current) {
        shownRef.current = true;
        setOpen(true);
      }
    }, delay);

    const exit = (e: MouseEvent) => {
      if (e.clientY > 24) return;
      if (!shownRef.current) {
        shownRef.current = true;
        setOpen(true);
      }
    };
    document.documentElement.addEventListener("mouseleave", exit);

    return () => {
      clearTimeout(t);
      document.documentElement.removeEventListener("mouseleave", exit);
    };
  }, [config?.enabled, config?.delayMs]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMsg("");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "popup",
          website: "",
          locale: locale === "en" || locale === "ru" ? locale : "az",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("err");
        setMsg(typeof data.message === "string" ? data.message : "Error");
        return;
      }
      setStatus("ok");
      setMsg(typeof data.message === "string" ? data.message : "OK");
      setTimeout(() => dismiss(true), 2200);
    } catch {
      setStatus("err");
      setMsg("Network error");
    }
  };

  if (!config?.enabled || !open) return null;

  return (
    <div
      className="fixed inset-0 z-[500] flex items-end justify-center p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nl-popup-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        aria-label="Close"
        onClick={() => dismiss(true)}
      />
      <div className="relative z-[1] w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl dark:bg-slate-900/40">
        <h2
          id="nl-popup-title"
          className="text-lg font-bold text-white md:text-xl"
        >
          {loc(config.title as L, locale)}
        </h2>
        {config.subtitle ? (
          <p className="mt-2 text-sm text-white/75">
            {loc(config.subtitle as L, locale)}
          </p>
        ) : null}

        {status === "ok" ? (
          <p className="mt-6 text-center text-lg text-emerald-300" aria-live="polite">
            ✓ {msg}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <label className="block text-xs font-medium text-white/80" htmlFor="nl-email">
              Email
            </label>
            <input
              id="nl-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={loc(config.placeholder as L, locale)}
              className="w-full rounded-xl border border-white/25 bg-black/20 px-4 py-3 text-white placeholder:text-white/40 outline-none ring-[var(--ds-color-accent)] focus:border-transparent focus:ring-2"
            />
            {status === "err" ? (
              <p className="text-sm text-red-300">{msg}</p>
            ) : null}
            <button
              type="submit"
              disabled={status === "loading"}
              className="mi-btn w-full rounded-xl bg-[var(--ds-color-accent)] py-3 text-sm font-bold text-[var(--ds-color-accent-fg)] disabled:opacity-60"
            >
              {status === "loading" ? "…" : loc(config.button as L, locale)}
            </button>
          </form>
        )}

        <button
          type="button"
          className="mt-4 w-full text-center text-sm text-white/60 underline-offset-2 hover:text-white hover:underline"
          onClick={() => dismiss(true)}
        >
          {loc(config.dismiss as L, locale)}
        </button>
      </div>
    </div>
  );
}
