// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Long admin forms (SEO, settings) need chunked navigation without route thrash.
// ⚡ DESIGN DECISION: `underline` default for editorial calm; `pills` for dense dashboards.
// 🔄 ALTERNATIVES: Accordion-only (rejected: poor for parallel comparison of fields).
// ♿ ACCESSIBILITY: `role="tablist"` / `tab` / `tabpanel`; roving `tabIndex` on active tab only.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type Variant = "underline" | "pills";

const TabsCtx = createContext<{
  value: string;
  setValue: (v: string) => void;
  variant: Variant;
  baseId: string;
} | null>(null);

export interface TabsProps {
  defaultValue: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}

export function Tabs({
  defaultValue,
  children,
  variant = "underline",
  className,
}: TabsProps) {
  const [value, setValue] = useState(defaultValue);
  const baseId = useId();
  return (
    <TabsCtx.Provider value={{ value, setValue, variant, baseId }}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsCtx.Provider>
  );
}

export function TabList({ className, children }: { className?: string; children: ReactNode }) {
  const ctx = useContext(TabsCtx);
  if (!ctx) throw new Error("TabList must be inside Tabs");
  return (
    <div
      role="tablist"
      className={cn(
        "flex flex-wrap gap-1 border-b border-border",
        ctx.variant === "pills" && "gap-2 border-0",
        className
      )}
    >
      {children}
    </div>
  );
}

export interface TabProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function Tab({ value, children, className }: TabProps) {
  const ctx = useContext(TabsCtx);
  if (!ctx) throw new Error("Tab must be inside Tabs");
  const selected = ctx.value === value;
  const tabId = `${ctx.baseId}-tab-${value}`;
  const panelId = `${ctx.baseId}-panel-${value}`;

  return (
    <button
      type="button"
      role="tab"
      id={tabId}
      aria-selected={selected}
      aria-controls={panelId}
      tabIndex={selected ? 0 : -1}
      className={cn(
        "relative px-4 py-2.5 text-sm font-medium transition-colors duration-fast",
        ctx.variant === "underline" &&
          (selected
            ? "text-accent after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-accent"
            : "text-subtle hover:text-foreground"),
        ctx.variant === "pills" &&
          (selected
            ? "rounded-full bg-accent text-accent-fg"
            : "rounded-full text-subtle hover:bg-[var(--ds-color-bg-muted)]"),
        className
      )}
      onClick={() => ctx.setValue(value)}
    >
      {children}
    </button>
  );
}

export interface TabPanelProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ value, children, className }: TabPanelProps) {
  const ctx = useContext(TabsCtx);
  if (!ctx) throw new Error("TabPanel must be inside Tabs");
  const selected = ctx.value === value;
  const tabId = `${ctx.baseId}-tab-${value}`;
  const panelId = `${ctx.baseId}-panel-${value}`;

  if (!selected) return null;

  return (
    <div
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
      className={cn("mt-6 outline-none", className)}
      tabIndex={0}
    >
      {children}
    </div>
  );
}
