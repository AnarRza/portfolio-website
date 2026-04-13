"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { TestimonialsCarousel } from "@/components/public/testimonials/TestimonialsCarousel";
import { TestimonialsGrid } from "@/components/public/testimonials/TestimonialsGrid";
import { StarRating } from "@/components/public/testimonials/StarRating";

type L = { az?: string; en?: string; ru?: string };

interface Testimonial {
  id: string | number;
  name: unknown;
  role: unknown;
  company: unknown;
  text: L | Record<string, string>;
  rating: number;
  avatar?: string;
  enabled?: boolean;
  order?: number;
  approved?: boolean;
}

export interface TestimonialsData {
  title?: L;
  subtitle?: L;
  testimonials?: Testimonial[];
  showRating?: boolean;
  displayMode?: "grid" | "carousel";
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? obj.en ?? obj.ru ?? "";
}

function locField(v: unknown, locale: string): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && !Array.isArray(v)) {
    const o = v as Record<string, string>;
    return o[locale] ?? o.az ?? o.en ?? o.ru ?? "";
  }
  return "";
}

const STAT_COPY: Record<
  string,
  { v1: string; l1: string; v2: string; l2: string; v3: string; l3: string }
> = {
  az: {
    v1: "50+",
    l1: "Müştəri",
    v2: "4.9/5",
    l2: "Ortalama reytinq",
    v3: "127%",
    l3: "Ortalama trafik artımı",
  },
  en: {
    v1: "50+",
    l1: "Clients",
    v2: "4.9/5",
    l2: "Average rating",
    v3: "127%",
    l3: "Avg. traffic growth",
  },
  ru: {
    v1: "50+",
    l1: "Клиентов",
    v2: "4.9/5",
    l2: "Средний рейтинг",
    v3: "127%",
    l3: "Средний рост трафика",
  },
};

export default function Testimonials(props?: {
  /** When set (e.g. from RSC), skips client fetch for the initial payload. */
  initialData?: TestimonialsData;
}) {
  const { initialData } = props ?? {};
  const locale = useLocale();
  const [data, setData] = useState<TestimonialsData | null>(
    initialData !== undefined ? initialData : null,
  );

  useEffect(() => {
    if (initialData !== undefined) return;
    fetch("/api/testimonials?featuredOnly=true")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: TestimonialsData | null) => {
        if (d) setData(d);
      })
      .catch(() => {});
  }, [initialData]);

  const items = useMemo(() => {
    return (data?.testimonials ?? []).sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0),
    );
  }, [data]);

  const featured = items[0];
  const forMarquee = useMemo(() => {
    if (items.length > 1) return items.slice(1);
    return items;
  }, [items]);

  const displayMode = data?.displayMode === "grid" ? "grid" : "carousel";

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

  const legacyMarqueeItems: Legacy[] = useMemo(() => {
    return forMarquee.map((t) => ({
      id: String(t.id),
      name:
        typeof t.name === "object" && t.name
          ? (t.name as Legacy["name"])
          : { az: String(t.name ?? ""), en: "", ru: "" },
      role:
        typeof t.role === "object" && t.role
          ? (t.role as Legacy["role"])
          : { az: String(t.role ?? ""), en: "", ru: "" },
      company:
        typeof t.company === "object" && t.company
          ? (t.company as Legacy["company"])
          : { az: String(t.company ?? ""), en: "", ru: "" },
      text:
        typeof t.text === "object" && t.text
          ? (t.text as Legacy["text"])
          : { az: String(t.text ?? ""), en: "", ru: "" },
      rating: t.rating,
      avatar: typeof t.avatar === "string" ? t.avatar : undefined,
      logoUrl:
        typeof (t as { logoUrl?: string }).logoUrl === "string"
          ? (t as { logoUrl?: string }).logoUrl
          : undefined,
    }));
  }, [forMarquee]);

  const stats = STAT_COPY[locale] ?? STAT_COPY.az;

  const sectionGradientClass =
    "section-padding-x relative isolate overflow-hidden py-16 md:py-24";

  const sectionBgStyle = {
    background: "linear-gradient(135deg, #0A0F1E 0%, #0F1729 100%)",
  } as const;

  const sectionBackdrop = (
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.06]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 20% 20%, var(--ds-color-accent) 0, transparent 45%), radial-gradient(circle at 80% 60%, #6366f1 0, transparent 40%)",
      }}
      aria-hidden
    />
  );

  if (!data || items.length === 0) {
    const emptyLabel =
      locale === "en"
        ? "Testimonials"
        : locale === "ru"
          ? "Отзывы"
          : "Rəylər";
    return (
      <section
        id="testimonials"
        className={sectionGradientClass}
        style={sectionBgStyle}
        aria-label={emptyLabel}
      >
        {sectionBackdrop}
        <div className="relative z-[1] mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-white/20 p-8 text-center text-white/60">
            {locale === "en"
              ? "No featured testimonials yet."
              : locale === "ru"
                ? "Пока нет избранных отзывов."
                : "Hələ öne çıxan rəy yoxdur."}
          </div>
        </div>
      </section>
    );
  }

  const fQuote = featured ? locField(featured.text, locale) : "";
  const fName = featured ? locField(featured.name, locale) : "";
  const fRole = featured ? locField(featured.role, locale) : "";
  const fCompany = featured ? locField(featured.company, locale) : "";
  const fAvatar =
    featured && typeof featured.avatar === "string" && featured.avatar.trim()
      ? featured.avatar.trim()
      : "";
  const fAvatarRemote = fAvatar ? /^https?:\/\//i.test(fAvatar) : false;

  const body: ReactNode = (
    <>
      <header className="mb-10 text-center md:mb-12">
        <p className="marketing-overline mb-3 text-[var(--ds-color-accent)]">
          {locale === "en"
            ? "TESTIMONIALS"
            : locale === "ru"
              ? "ОТЗЫВЫ"
              : "RƏYLƏR"}
        </p>
        <h2
          id="testimonials-heading"
          className="marketing-section-h2 marketing-section-h2--inverse text-balance"
        >
          {loc(data.title, locale) || "Müştəri rəyləri"}
        </h2>
        {data.subtitle && loc(data.subtitle, locale) ? (
          <p className="mx-auto mt-3 max-w-2xl text-lg text-white/65">
            {loc(data.subtitle, locale)}
          </p>
        ) : null}
      </header>

      {featured ? (
        <div className="relative mx-auto mb-14 max-w-4xl text-center md:mb-16">
          <span
            className="pointer-events-none block font-serif text-[120px] leading-none text-[var(--color-accent)] opacity-30 select-none md:text-[140px]"
            aria-hidden
          >
            &ldquo;
          </span>
          <blockquote className="relative z-[1] -mt-10 px-2 text-xl font-medium leading-snug text-white md:-mt-14 md:text-2xl lg:text-3xl">
            {fQuote}
          </blockquote>
          {data.showRating !== false ? (
            <div className="mt-6 flex justify-center">
              <StarRating rating={featured.rating} className="text-amber-400" />
            </div>
          ) : null}
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {fAvatar ? (
              <Image
                src={fAvatar}
                alt={fName ? `${fName}` : "Client"}
                width={56}
                height={56}
                className="size-14 rounded-full border-2 border-white/20 object-cover shadow-lg"
                unoptimized={!fAvatarRemote}
              />
            ) : (
              <div
                className="flex size-14 items-center justify-center rounded-full border-2 border-white/20 text-lg font-bold text-[var(--ds-color-accent-fg)] shadow-lg"
                style={{ background: "var(--ds-color-accent)" }}
                aria-hidden
              >
                {fName.charAt(0) || "•"}
              </div>
            )}
            <div className="text-center sm:text-left">
              <div className="text-lg font-semibold text-white">{fName}</div>
              <div className="text-sm text-white/60">
                {fRole}
                {fCompany ? ` · ${fCompany}` : ""}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {legacyMarqueeItems.length > 0 ? (
        <div className="rounded-3xl bg-white/5 p-4 backdrop-blur-md md:p-8">
          {displayMode === "grid" ? (
            <TestimonialsGrid
              items={legacyMarqueeItems}
              locale={locale}
              showRating={data.showRating !== false}
            />
          ) : (
            <TestimonialsCarousel
              items={legacyMarqueeItems}
              locale={locale}
              showRating={data.showRating !== false}
            />
          )}
        </div>
      ) : null}

      <div className="mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-3 md:gap-6">
        {[
          { v: stats.v1, l: stats.l1 },
          { v: stats.v2, l: stats.l2 },
          { v: stats.v3, l: stats.l3 },
        ].map((s) => (
          <div
            key={s.l}
            className="rounded-2xl border border-white/20 bg-white/10 px-6 py-6 text-center shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-md"
          >
            <div className="text-2xl font-bold tabular-nums text-white md:text-3xl">
              {s.v}
            </div>
            <div className="mt-2 text-sm font-medium text-white/75">{s.l}</div>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <section
      id="testimonials"
      className={sectionGradientClass}
      style={sectionBgStyle}
      aria-labelledby="testimonials-heading"
    >
      {sectionBackdrop}
      <div className="relative z-[1] mx-auto max-w-6xl">{body}</div>
    </section>
  );
}
