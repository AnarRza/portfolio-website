"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * IntersectionObserver adds the `visible` class when the element enters the viewport.
 * Pair with `.reveal` / `.reveal.visible` in CSS — animations stay in CSS only.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>(options?: {
  threshold?: number;
  rootMargin?: string;
}): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const threshold = options?.threshold ?? 0.1;
  const rootMargin = options?.rootMargin ?? "0px 0px -6% 0px";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          el.classList.add("visible");
          io.unobserve(el);
        }
      },
      { threshold, rootMargin },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin]);

  return ref;
}
