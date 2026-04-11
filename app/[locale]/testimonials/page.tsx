/**
 * @file page.tsx — /[locale]/testimonials
 * @description Public testimonials index: approved list + JSON-LD aggregate rating.
 *
 * WHY: SEO + dedicated URL for social proof beyond the home section.
 * HOW: Server-loads Prisma-backed legacy DTOs + `testimonials.meta` for headings.
 * ALTERNATIVES: Client-only fetch (rejected: weaker SEO).
 *
 * @dependencies next, @/lib/services/config.service, @/lib/services/testimonial.service, public testimonial components
 * @sideEffects none (read-only)
 */

import type { Metadata } from "next";

import { TestimonialsCarousel } from "@/components/public/testimonials/TestimonialsCarousel";
import { TestimonialsGrid } from "@/components/public/testimonials/TestimonialsGrid";
import { configService } from "@/lib/services/config.service";
import { testimonialService } from "@/lib/services/testimonial.service";

export const dynamic = "force-dynamic";

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function loc(
  v: unknown,
  locale: string,
): string {
  if (!v || typeof v !== "object" || Array.isArray(v)) return "";
  const o = v as Record<string, string>;
  return o[locale] ?? o.az ?? o.en ?? o.ru ?? "";
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const meta = await configService.getConfigValue("testimonials.meta");
  const m = isRecord(meta) ? meta : {};
  const title = loc(m.title, params.locale) || "Testimonials";
  return { title };
}

export default async function TestimonialsPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = params.locale;
  const [items, meta] = await Promise.all([
    testimonialService.getPublicLegacyItems(false),
    configService.getConfigValue("testimonials.meta"),
  ]);
  const m = isRecord(meta) ? meta : {};
  const title = loc(m.title, locale) || "Rəylər";
  const subtitle = loc(m.subtitle, locale);
  const showRating = typeof m.showRating === "boolean" ? m.showRating : true;
  const displayMode = m.displayMode === "grid" ? "grid" : "carousel";

  const avg =
    items.length > 0
      ? items.reduce((s, t) => s + t.rating, 0) / items.length
      : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    aggregateRating:
      items.length > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: avg.toFixed(2),
            reviewCount: items.length,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
    review: items.slice(0, 20).map((t) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: t.rating,
        bestRating: 5,
        worstRating: 1,
      },
      author: { "@type": "Person", name: t.name[locale as "az"] ?? t.name.az },
      reviewBody: t.text[locale as "az"] ?? t.text.az,
    })),
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        ) : null}
      </header>

      {items.length === 0 ? (
        <p className="text-center text-slate-500">Hələ təsdiqlənmiş rəy yoxdur.</p>
      ) : displayMode === "grid" ? (
        <TestimonialsGrid
          items={items}
          locale={locale}
          showRating={showRating}
        />
      ) : (
        <TestimonialsCarousel
          items={items}
          locale={locale}
          showRating={showRating}
        />
      )}
    </main>
  );
}
