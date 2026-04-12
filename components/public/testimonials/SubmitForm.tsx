/**
 * @file SubmitForm.tsx
 * @description Two-step public testimonial form with honeypot + optional reCAPTCHA token passthrough.
 *
 * WHY: Spec asks progressive disclosure + spam field hidden via CSS.
 * HOW: Client state machine → `POST /api/testimonials/submit` JSON.
 * ALTERNATIVES: Single long page (rejected: UX requirement).
 *
 * @dependencies react
 * @sideEffects fetch submit
 */

"use client";

import { useState } from "react";

import { StarRatingInput } from "@/components/admin/testimonials/StarRatingInput";

export function SubmitForm() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setErr(null);
    try {
      let recaptchaToken: string | undefined;
      const g = (
        globalThis as unknown as {
          grecaptcha?: { execute: (k: string, a: string) => Promise<string> };
        }
      ).grecaptcha;
      const key = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
      if (g && typeof key === "string" && key.length > 0) {
        try {
          recaptchaToken = await g.execute(key, "submit");
        } catch {
          // ignore — server may skip when secret unset
        }
      }

      const res = await fetch("/api/testimonials/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          position,
          rating,
          text,
          website,
          recaptchaToken,
        }),
      });
      const j = (await res.json()) as { message?: string };
      if (!res.ok) {
        throw new Error(j.message ?? "Göndərilmədi");
      }
      setDone(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Xəta");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/40">
        <p className="text-lg font-semibold text-emerald-800 dark:text-emerald-200">
          Təşəkkür edirik!
        </p>
        <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80">
          Rəyiniz moderasiyadan sonra yayımlana bilər.
        </p>
      </div>
    );
  }

  return (
    <form
      className="relative mx-auto max-w-lg space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900"
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 1) {
          setStep(2);
          return;
        }
        void submit();
      }}
    >
      <div className="flex gap-2 text-xs font-semibold text-gray-500">
        <span className={step === 1 ? "text-primary" : ""}>1. Əlaqə</span>
        <span>→</span>
        <span className={step === 2 ? "text-primary" : ""}>2. Rəy</span>
      </div>

      <div
        className="pointer-events-none absolute -left-[9999px] opacity-0"
        aria-hidden
      >
        <label>
          Website
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      {err ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-200">
          {err}
        </p>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Ad</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Şirkət</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Vəzifə</label>
            <input
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <StarRatingInput value={rating} onChange={setRating} label="Reytinq" />
          <div>
            <label className="mb-1 block text-sm font-medium">Mətn</label>
            <textarea
              required
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
      )}

      <div className="flex justify-between gap-2">
        {step === 2 ? (
          <button
            type="button"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
            onClick={() => setStep(1)}
          >
            Geri
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Göndərilir…" : step === 1 ? "Növbəti" : "Göndər"}
        </button>
      </div>
    </form>
  );
}
