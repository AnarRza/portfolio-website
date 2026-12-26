"use client";

import { useReportWebVitals } from "next/web-vitals";

const TRACKED_METRICS = new Set([
  "CLS",
  "FCP",
  "FID",
  "INP",
  "LCP",
  "TTFB",
]);

export default function WebVitals() {
  useReportWebVitals((metric) => {
    if (process.env.NODE_ENV !== "production") return;
    if (!TRACKED_METRICS.has(metric.name)) return;

    const page =
      typeof window !== "undefined" ? window.location.pathname : "";

    const payload = {
      metric: metric.name,
      value: metric.value,
      page,
      rating: metric.rating,
      id: metric.id,
    };

    void fetch("/api/analytics/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  });

  return null;
}
