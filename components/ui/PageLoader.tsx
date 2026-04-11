"use client";

import { useEffect, useLayoutEffect, useState } from "react";

const STORAGE_KEY = "portfolio-site-first-visit-done";

/**
 * Full-screen intro on first visit only (localStorage). Bar ~0.8s then fade out.
 */
export default function PageLoader() {
  const [phase, setPhase] = useState<"unknown" | "run" | "done">("unknown");
  const [bar, setBar] = useState(0);
  const [exiting, setExiting] = useState(false);

  useLayoutEffect(() => {
    try {
      if (typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY)) {
        setPhase("done");
        return;
      }
    } catch {
      setPhase("done");
      return;
    }
    setPhase("run");
  }, []);

  useEffect(() => {
    if (phase !== "run") return;
    const raf = requestAnimationFrame(() => setBar(100));
    const t1 = window.setTimeout(() => setExiting(true), 820);
    const t2 = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      setPhase("done");
    }, 1180);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase]);

  if (phase !== "run") return null;

  return (
    <div
      className={[
        "fixed inset-0 z-[10001] flex flex-col items-center justify-center gap-8 bg-[#0A0F1E] text-white",
        exiting ? "opacity-0 transition-opacity duration-500 ease-out" : "opacity-100",
      ].join(" ")}
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="font-display text-3xl font-semibold tracking-tight text-white/95 md:text-4xl">
        Portfolio
      </div>
      <div className="h-1 w-[min(280px,70vw)] overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-[var(--color-accent)] transition-[width] duration-[800ms] ease-out"
          style={{ width: `${bar}%` }}
        />
      </div>
    </div>
  );
}
