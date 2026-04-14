"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

function isTypingTarget(el: EventTarget | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return el.isContentEditable;
}

type Options = {
  locale: string;
  enabled: boolean;
};

/**
 * Sequential `g` + second key (vim-style) within a short window for admin navigation.
 */
export function useAdminGoHotkeys({ locale, enabled }: Options): void {
  const router = useRouter();
  const pendingRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (pendingRef.current !== null) {
      window.clearTimeout(pendingRef.current);
      pendingRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;

      const key = e.key.toLowerCase();

      if (key === "g") {
        clear();
        pendingRef.current = window.setTimeout(() => {
          pendingRef.current = null;
        }, 1000);
        return;
      }

      if (pendingRef.current === null) return;

      const go = (path: string) => {
        e.preventDefault();
        clear();
        router.push(`/${locale}${path}`);
      };

      if (key === "h") {
        go("/admin/home");
        return;
      }
      if (key === "b") {
        go("/admin/blog");
        return;
      }
      if (key === "c") {
        go("/admin/case-studies");
        return;
      }
      if (key === "l") {
        go("/admin/leads");
        return;
      }

      clear();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clear();
    };
  }, [clear, enabled, locale, router]);
}
