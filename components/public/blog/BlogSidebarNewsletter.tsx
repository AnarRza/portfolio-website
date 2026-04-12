/**
 * @file BlogSidebarNewsletter.tsx
 * @description Compact newsletter signup for blog article sidebar.
 */

"use client";

import { useState } from "react";

import { useToast } from "@/components/ToastProvider";

type Props = {
  locale: "az" | "en" | "ru";
  title: string;
  emailPlaceholder: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
};

export function BlogSidebarNewsletter({
  locale,
  title,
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
          source: "blog_article_sidebar",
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
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/90 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <p className="text-sm font-semibold text-[var(--color-text)]">{title}</p>
      <form onSubmit={(e) => void onSubmit(e)} className="mt-3 space-y-2">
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
          className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm dark:border-white/15 dark:bg-white/5"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-[var(--color-accent)] py-2 text-sm font-semibold text-[var(--ds-color-accent-fg)] disabled:opacity-50"
        >
          {busy ? "…" : submitLabel}
        </button>
      </form>
    </div>
  );
}
