"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useTheme } from "next-themes";
import { FaMoon, FaSun } from "react-icons/fa";
import { cn } from "@/lib/cn";

type Variant = "home" | "inner";

/** Sync with real `<html class>` because `resolvedTheme` can lag behind next-themes. */
function useHtmlHasDarkClass(): boolean {
  const [dark, setDark] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    const onStorage = (e: StorageEvent) => {
      if (e.key === "portfolio-theme") read();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      mo.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return dark;
}

export default function ThemeToggle({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  const { setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const isDark = useHtmlHasDarkClass();

  useEffect(() => {
    setMounted(true);
  }, []);

  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  const iconMuted =
    variant === "home"
      ? "text-white"
      : "text-slate-800 dark:text-slate-100";

  if (!mounted) {
    return (
      <span
        className={cn(
          "inline-flex h-11 w-11 shrink-0 items-center justify-center",
          className,
        )}
        aria-hidden
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors",
        "touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2",
        variant === "home"
          ? "focus-visible:ring-offset-transparent hover:bg-white/10"
          : "hover:bg-slate-100 focus-visible:ring-offset-white dark:hover:bg-white/10",
        className,
      )}
      aria-label={label}
    >
      <span className="relative inline-flex size-5 items-center justify-center">
        <FaMoon
          className={cn(
            "absolute size-5 transition-all duration-300 ease-out",
            iconMuted,
            isDark ? "scale-50 opacity-0" : "scale-100 opacity-100",
          )}
          aria-hidden
        />
        <FaSun
          className={cn(
            "absolute size-5 transition-all duration-300 ease-out",
            iconMuted,
            isDark ? "scale-100 opacity-100" : "scale-50 opacity-0",
          )}
          aria-hidden
        />
      </span>
    </button>
  );
}
