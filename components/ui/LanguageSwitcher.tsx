"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type Variant = "home" | "inner";

const LOCALES = [
  { id: "az", label: "Azərbaycanca", short: "AZ" },
  { id: "en", label: "English", short: "EN" },
  { id: "ru", label: "Русский", short: "RU" },
];

export default function LanguageSwitcher({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") setOpen(false);
  };

  const textMuted =
    variant === "home"
      ? "text-white"
      : "text-slate-800 dark:text-slate-100";

  return (
    <div ref={rootRef} className={cn("relative inline-block text-left", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors",
          "touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2",
          variant === "home"
            ? "focus-visible:ring-offset-transparent hover:bg-white/10"
            : "hover:bg-slate-100 focus-visible:ring-offset-white dark:hover:bg-white/10"
        )}
        aria-label="Switch language"
      >
        <span className={cn("flex flex-col items-center justify-center font-bold text-xs uppercase transition-colors duration-300", textMuted)}>
          {locale}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            "absolute right-0 z-[100] mt-2 min-w-[150px] overflow-hidden rounded-xl border py-1 shadow-xl",
            variant === "home"
              ? "border-white/15 bg-[#080c1cd9] backdrop-blur-md"
              : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
          )}
          onKeyDown={onMenuKeyDown}
        >
          {LOCALES.map((item) => {
            const isActive = item.id === locale;
            return (
              <Link
                key={item.id}
                href={pathname}
                locale={item.id}
                role="menuitem"
                onClick={() => setOpen(false)}
                className={cn(
                  "flex w-full items-center px-4 py-2.5 text-left text-sm font-medium transition-colors",
                  isActive ? "pointer-events-none opacity-50" : "",
                  variant === "home"
                    ? "text-white hover:bg-white/10"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
                  isActive && (variant === "home" ? "bg-white/10" : "bg-slate-100 dark:bg-slate-800")
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
