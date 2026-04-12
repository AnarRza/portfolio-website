/**
 * @file TestimonialsCarousel.tsx
 * @description Auto-advancing testimonial carousel with dots, pause on hover, drag on desktop.
 *
 * WHY: Matches admin-selected `displayMode` for marketing sections.
 * HOW: Index state + `setInterval` 4s; Framer `drag="x"` on inner track (simplified single-card view).
 * ALTERNATIVES: Embla Carousel (rejected: no dependency).
 *
 * @dependencies react, framer-motion, ./TestimonialCard
 * @sideEffects interval timer
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

import { TestimonialCard } from "./TestimonialCard";

type Legacy = {
  id: string;
  name: { az: string; en: string; ru: string };
  role: { az: string; en: string; ru: string };
  company: { az: string; en: string; ru: string };
  text: { az: string; en: string; ru: string };
  rating: number;
  avatar?: string;
  logoUrl?: string;
};

export function TestimonialsCarousel({
  items,
  locale,
  showRating,
}: {
  items: Legacy[];
  locale: string;
  showRating: boolean;
}) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  const n = items.length;
  const safe = n > 0 ? i % n : 0;

  const tick = useCallback(() => {
    setI((x) => (n <= 0 ? 0 : (x + 1) % n));
  }, [n]);

  useEffect(() => {
    if (n <= 1 || paused || reduce) return;
    const id = window.setInterval(tick, 4000);
    return () => window.clearInterval(id);
  }, [n, paused, reduce, tick]);

  if (n === 0) return null;

  const t = items[safe];

  return (
    <div
      className="mx-auto max-w-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -40) tick();
          if (info.offset.x > 40) {
            setI((x) => (n <= 0 ? 0 : (x - 1 + n) % n));
          }
        }}
      >
        <TestimonialCard
          key={t.id}
          name={t.name}
          role={t.role}
          company={t.company}
          text={t.text}
          rating={t.rating}
          avatar={t.avatar}
          logoUrl={t.logoUrl}
          locale={locale}
          showRating={showRating}
          index={0}
        />
      </motion.div>
      <div className="mt-4 flex justify-center gap-2">
        {items.map((it, idx) => (
          <button
            key={it.id}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            className={`size-2.5 rounded-full transition ${
              idx === safe ? "bg-primary" : "bg-gray-300 dark:bg-gray-600"
            }`}
            onClick={() => setI(idx)}
          />
        ))}
      </div>
    </div>
  );
}
