"use client";

import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * @description Sends anonymous page views to `/api/analytics/track` (skipped on `/admin` routes).
 */
export default function AnalyticsTracker() {
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!pathname) return;
    const parts = pathname.split("/").filter(Boolean);
    if (parts[1] === "admin") return;

    let sid = sessionStorage.getItem("portfolio_analytics_sid");
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem("portfolio_analytics_sid", sid);
    }

    const path = `${pathname}${window.location.search || ""}`;
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path,
        locale: locale === "en" || locale === "ru" ? locale : "az",
        referrer: document.referrer || null,
        sessionId: sid,
      }),
    });
  }, [pathname, locale]);

  return null;
}
