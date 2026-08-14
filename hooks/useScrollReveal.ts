"use client";

import { useEffect, useRef, useState } from "react";

export type UseScrollRevealOptions = {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
  delay?: number;
};


export function useScrollReveal<T extends HTMLElement = HTMLElement>(
  options: UseScrollRevealOptions = {},
) {
  const {
    threshold = 0.1,
    rootMargin = "0px 0px -50px 0px",
    once = true,
    delay = 0,
  } = options;

  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let timeoutId: ReturnType<typeof globalThis.setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        timeoutId = globalThis.setTimeout(() => {
          setIsVisible(true);
          if (once) observer.disconnect();
        }, delay);
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => {
      if (timeoutId !== undefined) globalThis.clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [threshold, rootMargin, once, delay]);

  return { ref, isVisible };
}
