/**
 * @file CookieBanner.tsx
 * @description GDPR cookie consent banner (client-only) with compact + expandable flows.
 *
 * WHY: Avoids SSR/client HTML drift while honoring admin copy + placement from `ConsentProvider`.
 * HOW: Framer Motion slide-up; persists via `setConsentAndPersist`; hidden on `/admin` routes.
 * ALTERNATIVES: Headless CMP iframe (rejected: custom logging + DB-driven copy).
 *
 * @dependencies framer-motion, next/link, next-intl, @/lib/context/consent.context, @/components/ToastProvider
 * @sideEffects localStorage + POST /api/consent via context
 */

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { useToast } from "@/components/ToastProvider";
import { useConsent } from "@/lib/context/consent.context";

import CookieSettings from "./CookieSettings";

function positionClasses(pos: string): string {
  if (pos === "bottom-left") {
    return "fixed bottom-4 left-4 z-[9999] w-[min(480px,calc(100vw-2rem))] md:bottom-6 md:left-6";
  }
  if (pos === "bottom-right") {
    return "fixed bottom-4 right-4 z-[9999] w-[min(480px,calc(100vw-2rem))] md:bottom-6 md:right-6";
  }
  return "fixed bottom-4 left-4 right-4 z-[9999] md:bottom-6 md:left-6 md:right-6 mx-auto max-w-4xl";
}

export default function CookieBanner() {
  const pathname = usePathname();
  const locale = useLocale();
  const { publicConfig, showBanner, setConsentAndPersist, consent, hydrated } = useConsent();
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [draftA, setDraftA] = useState(false);
  const [draftM, setDraftM] = useState(false);
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  const onAdmin = Boolean(pathname?.includes("/admin"));

  const labels = useMemo(() => {
    if (locale === "en") {
      return {
        acceptAll: "Accept all",
        necessaryOnly: "Necessary only",
        manage: "Manage preferences",
        policy: "Cookie policy",
        saved: "Preferences saved",
        rateLimited: "Too many requests. Try again later.",
        syncFailed: "Saved locally, but server sync failed.",
      };
    }
    if (locale === "ru") {
      return {
        acceptAll: "Принять все",
        necessaryOnly: "Только необходимые",
        manage: "Настроить",
        policy: "Политика cookie",
        saved: "Настройки сохранены",
        rateLimited: "Слишком много запросов. Попробуйте позже.",
        syncFailed: "Сохранено локально, но синхронизация не удалась.",
      };
    }
    return {
      acceptAll: "Hamısını qəbul et",
      necessaryOnly: "Zəruri olanlar",
      manage: "Seçimləri idarə et",
      policy: "Cookie siyasəti",
      saved: "Seçimlər saxlanıldı",
      rateLimited: "Çox sorğu. Sonra yenidən cəhd edin.",
      syncFailed: "Yerli saxlanıldı, server sinxronu alınmadı.",
    };
  }, [locale]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setExpanded(false);
    }
    if (expanded && showBanner && !onAdmin) {
      window.addEventListener("keydown", onKey);
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, showBanner, onAdmin]);

  const openExpanded = useCallback(() => {
    setDraftA(consent?.analytics ?? false);
    setDraftM(consent?.marketing ?? false);
    setExpanded(true);
  }, [consent]);

  const reportConsentResult = useCallback(
    (result: { ok: boolean; status: number }) => {
      if (result.ok) {
        toast(labels.saved, "success");
        return;
      }
      if (result.status === 429) {
        toast(labels.rateLimited, "error");
        return;
      }
      toast(labels.syncFailed, "warning");
    },
    [labels, toast],
  );

  const acceptAll = useCallback(async () => {
    const r = await setConsentAndPersist(
      { necessary: true, analytics: true, marketing: true },
      { locale },
    );
    reportConsentResult(r);
    setExpanded(false);
  }, [locale, reportConsentResult, setConsentAndPersist]);

  const necessaryOnly = useCallback(async () => {
    const r = await setConsentAndPersist(
      { necessary: true, analytics: false, marketing: false },
      { locale },
    );
    reportConsentResult(r);
    setExpanded(false);
  }, [locale, reportConsentResult, setConsentAndPersist]);

  const saveCustom = useCallback(async () => {
    const r = await setConsentAndPersist(
      { necessary: true, analytics: draftA, marketing: draftM },
      { locale },
    );
    reportConsentResult(r);
    setExpanded(false);
  }, [draftA, draftM, locale, reportConsentResult, setConsentAndPersist]);

  if (!hydrated || !showBanner || onAdmin) return null;

  const pos = publicConfig.bannerPosition;

  return (
    <AnimatePresence>
      <motion.div
        key="cookie-banner"
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-label={publicConfig.title}
        initial={reduceMotion ? { opacity: 0 } : { y: "100%", opacity: 0 }}
        animate={reduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { y: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        className={`${positionClasses(pos)} rounded-2xl border border-[var(--color-primary,#7c3aed)]/25 bg-white/95 p-4 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-gray-900/95 md:p-6`}
      >
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none" aria-hidden>
            🍪
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white md:text-lg">
              {publicConfig.title}
            </h2>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {publicConfig.description}
            </p>
            <div className="mt-3">
              <Link
                href={`/${locale}/cookie-policy`}
                className="text-sm font-semibold text-[var(--color-primary,#7c3aed)] underline-offset-2 hover:underline"
              >
                {labels.policy}
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => void necessaryOnly()}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#7c3aed)] dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                {labels.necessaryOnly}
              </button>
              <button
                type="button"
                onClick={() => void acceptAll()}
                className="rounded-xl bg-[var(--color-primary,#7c3aed)] px-4 py-2.5 text-sm font-bold text-[var(--color-on-primary,#ffffff)] shadow-sm transition hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-primary,#7c3aed)]"
              >
                {labels.acceptAll}
              </button>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => (expanded ? setExpanded(false) : openExpanded())}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--color-primary,#7c3aed)] underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#7c3aed)]"
              >
                {labels.manage}
                <span className="ml-1" aria-hidden>
                  {expanded ? "▲" : "▼"}
                </span>
              </button>
            </div>

            <CookieSettings
              open={expanded}
              draftAnalytics={draftA}
              draftMarketing={draftM}
              onDraftAnalytics={setDraftA}
              onDraftMarketing={setDraftM}
              necessaryLabel={publicConfig.necessaryLabel}
              necessaryDesc={publicConfig.necessaryDesc}
              analyticsLabel={publicConfig.analyticsLabel}
              analyticsDesc={publicConfig.analyticsDesc}
              marketingLabel={publicConfig.marketingLabel}
              marketingDesc={publicConfig.marketingDesc}
              onSave={() => void saveCustom()}
            />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
