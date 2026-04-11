/**
 * @file TestimonialsGrid.tsx
 * @description Masonry-style responsive columns for approved testimonial cards.
 *
 * WHY: Spec asks 3 / 2 / 1 columns with stagger handled in `TestimonialCard`.
 * HOW: CSS `columns-*` with `break-inside-avoid` on children.
 * ALTERNATIVES: `react-masonry-css` (rejected: avoid new dependency).
 *
 * @dependencies react, ./TestimonialCard
 * @sideEffects none
 */

"use client";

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

export function TestimonialsGrid({
  items,
  locale,
  showRating,
}: {
  items: Legacy[];
  locale: string;
  showRating: boolean;
}) {
  return (
    <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
      {items.map((t, i) => (
        <div key={t.id} className="mb-6 break-inside-avoid">
          <TestimonialCard
            name={t.name}
            role={t.role}
            company={t.company}
            text={t.text}
            rating={t.rating}
            avatar={t.avatar}
            logoUrl={t.logoUrl}
            locale={locale}
            showRating={showRating}
            index={i}
          />
        </div>
      ))}
    </div>
  );
}
