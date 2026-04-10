"use client";

import { createContext, useContext, type ReactNode } from "react";

type SiteConfig = Record<string, unknown>;

const ConfigContext = createContext<SiteConfig>({});

export function useConfig() {
  return useContext(ConfigContext);
}

export function ConfigProvider({ children }: { children: ReactNode }) {
  return <ConfigContext.Provider value={{}}>{children}</ConfigContext.Provider>;
}
