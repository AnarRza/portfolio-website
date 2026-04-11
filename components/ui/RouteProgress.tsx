"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Thin top bar during client navigations (App Router — pathname changes).
 */
export default function RouteProgress() {
  const pathname = usePathname();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];

    setVisible(true);
    setWidth(12);
    const t0 = window.setTimeout(() => setWidth(78), 30);
    const t1 = window.setTimeout(() => setWidth(100), 220);
    const t2 = window.setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 420);
    timers.current.push(t0, t1, t2);
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    };
  }, [pathname]);

  if (!visible && width === 0) return null;

  return (
    <div
      className="pointer-events-none fixed left-0 top-[3px] z-[101] h-0.5 w-full"
      aria-hidden
    >
      <div
        className="h-full bg-[var(--color-accent)] transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${width}%`,
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  );
}
