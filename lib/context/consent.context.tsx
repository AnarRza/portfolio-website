/**
 * @file consent.context.tsx
 * @description Client consent state: localStorage persistence, 365-day expiry, and footer-driven banner reopen.
 *
 * WHY: Keeps marketing scripts and banner UI in sync without SSR hydration drift.
 * HOW: Hydrates from `cookie-consent` key; exposes `useConsent` for scripts + footer triggers.
 * ALTERNATIVES: third-party CMP (rejected: bespoke UX + DB logging requirements).
 *
 * @dependencies react, @/lib/types/gdpr-public
 * @sideEffects localStorage read/write, optional POST /api/consent
 */

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { PublicGdprBannerDto } from "@/lib/types/gdpr-public";

export const COOKIE_CONSENT_STORAGE_KEY = "cookie-consent";
const CONSENT_TTL_MS = 365 * 24 * 60 * 60 * 1000;

export type ConsentCategories = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

export type StoredConsent = ConsentCategories & {
  savedAt: number;
};

type ConsentContextValue = {
  publicConfig: PublicGdprBannerDto;
  hydrated: boolean;
  consent: StoredConsent | null;
  showBanner: boolean;
  setConsentAndPersist: (
    next: ConsentCategories,
    meta?: { locale?: string; logRemote?: boolean },
  ) => Promise<{ ok: boolean; status: number }>;
  triggerBanner: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

function isStoredConsent(v: unknown): v is StoredConsent {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  if (o.necessary !== true) return false;
  if (typeof o.analytics !== "boolean") return false;
  if (typeof o.marketing !== "boolean") return false;
  if (typeof o.savedAt !== "number") return false;
  return true;
}

function readStoredConsent(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isStoredConsent(parsed)) {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      return null;
    }
    if (Date.now() - parsed.savedAt >= CONSENT_TTL_MS) {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    try {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return null;
  }
}

export function ConsentProvider({
  children,
  initialPublicConfig,
}: {
  children: ReactNode;
  initialPublicConfig: PublicGdprBannerDto;
}) {
  const [publicConfig, setPublicConfig] = useState<PublicGdprBannerDto>(initialPublicConfig);
  const [hydrated, setHydrated] = useState(false);
  const [consent, setConsent] = useState<StoredConsent | null>(null);
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    setPublicConfig(initialPublicConfig);
  }, [initialPublicConfig]);

  useEffect(() => {
    setConsent(readStoredConsent());
    setHydrated(true);
  }, []);

  const storedValid = Boolean(
    consent && Date.now() - consent.savedAt < CONSENT_TTL_MS,
  );

  const showBanner = Boolean(
    publicConfig.bannerActive && (forceOpen || !storedValid),
  );

  const setConsentAndPersist = useCallback(
    async (next: ConsentCategories, meta?: { locale?: string; logRemote?: boolean }) => {
      const saved: StoredConsent = {
        ...next,
        savedAt: Date.now(),
      };
      try {
        window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(saved));
      } catch {
        /* quota / private mode */
      }
      setConsent(saved);
      setForceOpen(false);
      const logRemote = meta?.logRemote !== false;
      if (!logRemote) {
        return { ok: true, status: 200 };
      }
      try {
        const res = await fetch("/api/consent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            necessary: true,
            analytics: next.analytics,
            marketing: next.marketing,
            locale: meta?.locale,
            userAgent:
              typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 2048) : null,
          }),
        });
        return { ok: res.ok, status: res.status };
      } catch {
        return { ok: false, status: 0 };
      }
    },
    [],
  );

  const triggerBanner = useCallback(() => {
    setForceOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      publicConfig,
      hydrated,
      consent,
      showBanner,
      setConsentAndPersist,
      triggerBanner,
    }),
    [publicConfig, hydrated, consent, showBanner, setConsentAndPersist, triggerBanner],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentContextValue {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error("useConsent must be used within ConsentProvider");
  }
  return ctx;
}
