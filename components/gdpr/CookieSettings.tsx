/**
 * @file CookieSettings.tsx
 * @description Expanded GDPR cookie preferences panel with three category toggles.
 *
 * WHY: Separates dense controls from the compact banner shell for readability + a11y.
 * HOW: Controlled draft toggles; necessary row is always on and disabled per policy.
 * ALTERNATIVES: Native `<details>` only (rejected: need consistent toggle UX + motion).
 *
 * @dependencies react, framer-motion
 * @sideEffects none (presentational; parent persists)
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocale } from "next-intl";

export type CookieSettingsProps = {
  open: boolean;
  draftAnalytics: boolean;
  draftMarketing: boolean;
  onDraftAnalytics: (v: boolean) => void;
  onDraftMarketing: (v: boolean) => void;
  necessaryLabel: string;
  necessaryDesc: string;
  analyticsLabel: string;
  analyticsDesc: string;
  marketingLabel: string;
  marketingDesc: string;
  onSave: () => void;
};

function toggleClass(on: boolean, interactive: boolean): string {
  return [
    "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition",
    interactive ? "cursor-pointer" : "cursor-not-allowed opacity-90",
    on
      ? "border-[var(--color-primary,#7c3aed)] bg-[var(--color-primary,#7c3aed)]"
      : "border-slate-300 bg-slate-200 dark:border-white/20 dark:bg-white/10",
  ].join(" ");
}

export default function CookieSettings({
  open,
  draftAnalytics,
  draftMarketing,
  onDraftAnalytics,
  onDraftMarketing,
  necessaryLabel,
  necessaryDesc,
  analyticsLabel,
  analyticsDesc,
  marketingLabel,
  marketingDesc,
  onSave,
}: CookieSettingsProps) {
  const locale = useLocale();
  const reduceMotion = useReducedMotion();

  const saveLabel =
    locale === "en" ? "Save my choices" : locale === "ru" ? "Сохранить выбор" : "Seçimimi saxla";

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="settings"
          initial={reduceMotion ? false : { height: 0, opacity: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="overflow-hidden"
        >
          <div className="mt-4 space-y-4 border-t border-slate-200/60 pt-4 dark:border-white/10">
            <div className="flex gap-3">
              <button
                type="button"
                role="switch"
                aria-checked
                disabled
                className={toggleClass(true, false)}
                aria-label={necessaryLabel}
              >
                <span className="pointer-events-none absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{necessaryLabel}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{necessaryDesc}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={draftAnalytics}
                onClick={() => onDraftAnalytics(!draftAnalytics)}
                className={toggleClass(draftAnalytics, true)}
                aria-label={analyticsLabel}
              >
                <span
                  className={`pointer-events-none absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    draftAnalytics ? "left-6" : "left-1"
                  }`}
                />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{analyticsLabel}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{analyticsDesc}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={draftMarketing}
                onClick={() => onDraftMarketing(!draftMarketing)}
                className={toggleClass(draftMarketing, true)}
                aria-label={marketingLabel}
              >
                <span
                  className={`pointer-events-none absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    draftMarketing ? "left-6" : "left-1"
                  }`}
                />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{marketingLabel}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{marketingDesc}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSave}
              className="w-full rounded-xl bg-[var(--color-primary,#7c3aed)] py-2.5 text-sm font-bold text-[var(--color-on-primary,#ffffff)] shadow-sm transition hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--color-primary,#7c3aed)]"
            >
              {saveLabel}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
