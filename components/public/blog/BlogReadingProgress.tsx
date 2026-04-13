/**
 * @file BlogReadingProgress.tsx
 * @description Thin scroll progress bar (brand accent) for article pages.
 */

"use client";

import { useEffect, useState } from "react";

export function BlogReadingProgress() {
  const [p, setP] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const scrollable = el.scrollHeight - el.clientHeight;
      const x = scrollable > 0 ? el.scrollTop / scrollable : 0;
      setP(Math.min(1, Math.max(0, x)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[3px] origin-left bg-[var(--color-border)]/40 dark:bg-white/10"
      style={{ top: "max(0px, env(safe-area-inset-top))" }}
      aria-hidden
    >
      <div
        className="h-full bg-[var(--color-accent)] motion-reduce:transition-none"
        style={{
          transform: `scaleX(${p})`,
          transformOrigin: "left center",
          transition: "transform 120ms linear",
        }}
      />
    </div>
  );
}
