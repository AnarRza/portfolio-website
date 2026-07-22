"use client";

import { usePathname } from "next/navigation";
import { useCallback } from "react";

function getSessionId() {
  try {
    let sid = sessionStorage.getItem("portfolio_analytics_sid");
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem("portfolio_analytics_sid", sid);
    }
    return sid;
  } catch {
    return "anonymous";
  }
}

export function useTrackEvent() {
  const pathname = usePathname();

  return useCallback(
    (category: string, action: string, label?: string, value?: number) => {
      if (typeof window === "undefined" || !pathname) return;
      const parts = pathname.split("/").filter(Boolean);
      if (parts[1] === "admin") return;

      const sid = getSessionId();
      const path = `${pathname}${window.location.search || ""}`;

      void fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          action,
          label,
          value,
          path,
          sessionId: sid,
        }),
      }).catch(() => {
        // fail silently for analytics
      });
    },
    [pathname],
  );
}

