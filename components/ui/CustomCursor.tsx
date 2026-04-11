"use client";

import { useEffect, useRef, useState } from "react";

const LERP = 0.22;
const RING_SIZE_LERP = 0.14;
const DOT_SIZE = 8;
const RING_MIN = 40;
const RING_MAX = 60;
const DOT_CLICK = 1.35;

function scanInteractive(el: Element | null): { ring: number; dot: number } {
  if (!el || !(el instanceof Element)) return { ring: RING_MIN, dot: 1 };
  const t = el.closest(
    "a[href],button:not([disabled]),[role='button']:not([aria-disabled='true']),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),summary,[data-cursor-hover]",
  );
  if (!t) return { ring: RING_MIN, dot: 1 };
  const clickable = t.matches(
    "a[href],button:not([disabled]),[role='button']:not([aria-disabled='true']),input,textarea,select,summary",
  );
  return { ring: RING_MAX, dot: clickable ? DOT_CLICK : 1 };
}

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const ringSize = useRef(RING_MIN);
  const dotScale = useRef(1);
  const targetRing = useRef(RING_MIN);
  const targetDot = useRef(1);
  const rafId = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(mq.matches && !reduce.matches);
    sync();
    mq.addEventListener("change", sync);
    reduce.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("custom-cursor-active");
      return () => undefined;
    }

    document.body.classList.add("custom-cursor-active");

    const onMove = (e: MouseEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY };
      const top = document.elementFromPoint(e.clientX, e.clientY);
      const { ring, dot } = scanInteractive(top);
      targetRing.current = ring;
      targetDot.current = dot;
    };

    const onDown = () => {
      targetDot.current = Math.max(targetDot.current, 1.2);
    };
    const onUp = () => {
      const top = document.elementFromPoint(mouse.current.x, mouse.current.y);
      const { dot } = scanInteractive(top);
      targetDot.current = dot;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    const tick = () => {
      ringPos.current.x += (mouse.current.x - ringPos.current.x) * LERP;
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * LERP;
      ringSize.current +=
        (targetRing.current - ringSize.current) * RING_SIZE_LERP;
      dotScale.current += (targetDot.current - dotScale.current) * RING_SIZE_LERP;

      const dot = dotRef.current;
      const ring = ringRef.current;
      if (dot) {
        dot.style.transform = `translate3d(${mouse.current.x}px,${mouse.current.y}px,0) translate(-50%,-50%) scale(${dotScale.current})`;
      }
      if (ring) {
        const rs = ringSize.current;
        ring.style.width = `${rs}px`;
        ring.style.height = `${rs}px`;
        ring.style.transform = `translate3d(${ringPos.current.x}px,${ringPos.current.y}px,0) translate(-50%,-50%)`;
      }
      rafId.current = requestAnimationFrame(tick);
    };
    rafId.current = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      cancelAnimationFrame(rafId.current);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[10050] hidden lg:block" aria-hidden>
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 rounded-full border-2 border-[var(--color-accent)] will-change-[transform,width,height]"
        style={{
          width: RING_MIN,
          height: RING_MIN,
          transform: "translate3d(-100px,-100px,0) translate(-50%,-50%)",
          opacity: 0.55,
        }}
      />
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 rounded-full bg-[var(--color-accent)] will-change-transform"
        style={{
          width: DOT_SIZE,
          height: DOT_SIZE,
          transform: "translate3d(-100px,-100px,0) translate(-50%,-50%)",
        }}
      />
    </div>
  );
}
