/**
 * @file BlogNewsletterCta.tsx
 * @description Mid-page newsletter CTA for blog index (public subscribe API).
 */

"use client";

import { useState } from "react";

import { useToast } from "@/components/ToastProvider";

type Props = {
  locale: "az" | "en" | "ru";
  title: string;
  subtitle: string;
  emailPlaceholder: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
};

export function BlogNewsletterCta({
  locale,
  title,
  subtitle,
  emailPlaceholder,
  submitLabel,
  successMessage,
  errorMessage,
}: Props) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          website: hp,
          source: "blog_index",
          locale,
        }),
      });
      const j = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast(j.message ?? errorMessage, "error");
        return;
      }
      toast(successMessage, "success");
      setEmail("");
    } catch {
      toast(errorMessage, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="col-span-full my-2">
      <div className="rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-hover)] p-px shadow-lg shadow-[var(--color-accent)]/20">
        <div className="rounded-[15px] bg-[var(--color-primary)] px-6 py-8 dark:bg-[#0a0f1e] md:px-10 md:py-10">
          <h2
            className="font-heading font-bold text-white dark:text-[var(--color-text)]"
            style={{ fontSize: "clamp(1.25rem, 2.5vw, 1.75rem)" }}
          >
            {title}
          </h2>
          <p
            className="mt-2 max-w-2xl text-white/80 dark:text-[var(--color-text-muted)]"
            style={{ fontSize: "clamp(0.875rem, 1.4vw, 1rem)" }}
          >
            {subtitle}
          </p>
          <form
            onSubmit={(e) => void onSubmit(e)}
            className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              name="website"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
            />
            <label className="sr-only">{emailPlaceholder}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={emailPlaceholder}
              className="h-12 min-h-[48px] flex-1 rounded-xl border border-white/20 bg-white/10 px-4 text-white placeholder:text-white/50 focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40 dark:border-white/15 dark:bg-white/5 dark:text-[var(--color-text)] dark:placeholder:text-[var(--color-text-muted)]"
            />
            <button
              type="submit"
              disabled={busy}
              className="h-12 min-h-[48px] shrink-0 rounded-xl bg-[var(--color-accent)] px-6 text-sm font-semibold text-[var(--ds-color-accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "…" : submitLabel}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
