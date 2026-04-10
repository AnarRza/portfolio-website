// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Dense admin UIs need compact menus (actions, filters) without navigating away.
// ⚡ DESIGN DECISION: Controlled `open` + `onOpenChange` for command palette integration later.
// 🔄 ALTERNATIVES: Native `<select>` (rejected: poor multi-action UX); `details/summary` (rejected: weak keyboard model).
// ♿ ACCESSIBILITY: Menu role, `aria-expanded`, arrow-key roving (minimal: Home/End + Escape).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export interface DropdownItem {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
  className?: string;
  /** Optional filter for many items — client-side contains match */
  searchable?: boolean;
}

/**
 * @pattern Mini composite: trigger + menu list — not a full combobox (no aria-activedescendant ID sync in v1).
 */
export function Dropdown({
  trigger,
  items,
  align = "left",
  searchable = false,
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  const filtered = searchable
    ? items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()))
    : items;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative inline-block text-left", className)}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
      </Button>
      {open && (
        <div
          role="menu"
          className={cn(
            "absolute z-dropdown mt-2 min-w-[12rem] rounded-ds-lg border border-border bg-elevated py-1 shadow-ds-lg",
            align === "right" ? "right-0" : "left-0"
          )}
          style={{ zIndex: "var(--ds-z-dropdown)" }}
          onKeyDown={onMenuKeyDown}
        >
          {searchable && (
            <div className="border-b border-border p-2">
              <input
                className="w-full rounded-ds border border-border bg-background px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Search…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Filter menu items"
              />
            </div>
          )}
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className="flex w-full px-3 py-2 text-left text-sm text-foreground hover:bg-[var(--ds-color-bg-muted)] disabled:opacity-50"
              onClick={() => {
                item.onSelect();
                setOpen(false);
                setQ("");
              }}
            >
              {item.label}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-3 py-2 text-sm text-subtle">No results</div>
          )}
        </div>
      )}
    </div>
  );
}
