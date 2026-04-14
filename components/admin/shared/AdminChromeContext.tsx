"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { AdminPreviewTarget } from "@/lib/admin/admin-page-chrome";

type AdminChromeContextValue = {
  previewOverride: AdminPreviewTarget | null;
  setPreviewOverride: (next: AdminPreviewTarget | null) => void;
};

const AdminChromeContext = createContext<AdminChromeContextValue | null>(null);

export function AdminChromeProvider({ children }: { children: ReactNode }) {
  const [previewOverride, setPreviewOverrideState] =
    useState<AdminPreviewTarget | null>(null);

  const setPreviewOverride = useCallback((next: AdminPreviewTarget | null) => {
    setPreviewOverrideState(next);
  }, []);

  const value = useMemo(
    () => ({ previewOverride, setPreviewOverride }),
    [previewOverride, setPreviewOverride],
  );

  return (
    <AdminChromeContext.Provider value={value}>
      {children}
    </AdminChromeContext.Provider>
  );
}

export function useAdminChromePreview(): AdminChromeContextValue {
  const ctx = useContext(AdminChromeContext);
  if (!ctx) {
    return {
      previewOverride: null,
      setPreviewOverride: () => {},
    };
  }
  return ctx;
}
