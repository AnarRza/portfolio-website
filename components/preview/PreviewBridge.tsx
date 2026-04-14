"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";
import {
  PREVIEW_MESSAGE_SOURCE,
  isPreviewParentMessage,
} from "@/lib/preview/post-message";
import type { PreviewChildToParent } from "@/lib/preview/post-message";

const LIVE_CLASS = "preview-section-live";

function postToParent(msg: PreviewChildToParent) {
  if (window.parent === window) return;
  window.parent.postMessage(msg, window.location.origin);
}

/**
 * Runs on public pages when `?preview=` is present: READY ping, scroll telemetry, highlight commands.
 */
export default function PreviewBridge() {
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const hasPreview = Boolean(searchParams.get("preview"));
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [adminHref, setAdminHref] = useState("/admin/home");

  const clearHighlight = useCallback(() => {
    document.querySelectorAll(`.${LIVE_CLASS}`).forEach((n) => {
      n.classList.remove(LIVE_CLASS);
    });
  }, []);

  const applyHighlight = useCallback(
    (section: string) => {
      clearHighlight();
      const el = document.getElementById(section);
      if (!el) return;
      el.classList.add(LIVE_CLASS);
      setActiveSection(section);
      if (!reduceMotion) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        el.scrollIntoView({ block: "center" });
      }
    },
    [clearHighlight, reduceMotion],
  );

  useEffect(() => {
    if (!hasPreview) return;

    if (typeof window !== "undefined") {
      const path = window.location.pathname.replace(/^\/(az|en|ru)/, "");
      if (path.startsWith("/about")) setAdminHref("/admin/about");
      else setAdminHref("/admin/home");
    }

    postToParent({ type: "READY", source: PREVIEW_MESSAGE_SOURCE });

    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        postToParent({
          type: "SCROLL_POSITION",
          y: window.scrollY,
          source: PREVIEW_MESSAGE_SOURCE,
        });
        scrollTimer = null;
      }, 80);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onMsg = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (!isPreviewParentMessage(ev.data)) return;
      if (ev.data.type === "HIGHLIGHT_SECTION") {
        applyHighlight(ev.data.section);
      }
      if (ev.data.type === "SCROLL_TO_SECTION") {
        const el = document.getElementById(ev.data.section);
        el?.scrollIntoView(
          reduceMotion ? { block: "start" } : { behavior: "smooth", block: "start" },
        );
      }
    };
    window.addEventListener("message", onMsg);
    return () => {
      window.removeEventListener("message", onMsg);
      window.removeEventListener("scroll", onScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
      clearHighlight();
    };
  }, [applyHighlight, clearHighlight, hasPreview, reduceMotion]);

  if (!hasPreview) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]">
      {activeSection ? (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="pointer-events-auto absolute left-4 top-20 md:left-8"
        >
          <Link
            href={adminHref}
            className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg ring-1 ring-white/20 hover:bg-violet-500"
          >
            ✏️ Redaktə et
          </Link>
        </motion.div>
      ) : null}
    </div>
  );
}
