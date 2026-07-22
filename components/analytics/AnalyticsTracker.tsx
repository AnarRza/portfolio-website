"use client";

import { useLocale } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, Suspense } from "react";
import { useTheme } from "next-themes";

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

function TrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  
  const mountTime = useRef(Date.now());
  const pathRef = useRef("");
  const themeRef = useRef(resolvedTheme);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!pathname) return;
    const parts = pathname.split("/").filter(Boolean);
    if (parts[1] === "admin") return;

    const sid = getSessionId();
    const path = `${pathname}${window.location.search || ""}`;
    pathRef.current = path;
    mountTime.current = Date.now();

    const utmSource = searchParams?.get("utm_source");
    const utmMedium = searchParams?.get("utm_medium");
    const utmCampaign = searchParams?.get("utm_campaign");

    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path,
        locale: locale === "en" || locale === "ru" ? locale : "az",
        referrer: document.referrer || null,
        sessionId: sid,
        utmSource,
        utmMedium,
        utmCampaign,
      }),
    });

    const handleUnload = () => {
      const timeSpent = Math.round((Date.now() - mountTime.current) / 1000);
      if (timeSpent > 2) {
        const payload = JSON.stringify({
          category: "engagement",
          action: "time_on_page",
          value: timeSpent,
          path: pathRef.current,
          sessionId: sid,
        });
        navigator.sendBeacon("/api/analytics/event", new Blob([payload], { type: "application/json" }));
      }
      mountTime.current = Date.now();
    };

    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      handleUnload();
    };
  }, [pathname, locale, searchParams]);

  useEffect(() => {
    if (typeof window === "undefined" || !pathname) return;
    const parts = pathname.split("/").filter(Boolean);
    if (parts[1] === "admin") return;
    if (!resolvedTheme || resolvedTheme === themeRef.current) return;
    
    themeRef.current = resolvedTheme;
    const sid = getSessionId();

    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: "preference",
        action: "theme_change",
        label: resolvedTheme,
        path: pathRef.current,
        sessionId: sid,
      }),
    });
  }, [resolvedTheme, pathname]);

  return null;
}

/**
 * @description Sends anonymous page views to `/api/analytics/track` (skipped on `/admin` routes).
 */
export default function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}
