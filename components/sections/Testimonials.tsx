"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { FaQuoteLeft } from "react-icons/fa";
import { cn } from "@/lib/cn";

type L = { az?: string; en?: string; ru?: string };

interface Testimonial {
  id: number;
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

interface TestimonialsData {
  title?: L;
  subtitle?: L;
  testimonials?: Testimonial[];
  showRating?: boolean;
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

function StarRow({ rating }: { rating: number }) {
  const full = Math.min(5, Math.max(0, Math.round(Number(rating) || 5)));
  return (
    <div className="flex gap-0.5 text-[#EAB308]" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={cn("text-lg leading-none", i < full ? "opacity-100" : "opacity-35")}
        >
          ★
        </span>
      ))}
    </div>
  );
}

function MarqueeRow({
  items,
  row,
  locale,
  data,
}: {
  items: Testimonial[];
  row: "a" | "b";
  locale: string;
  data: TestimonialsData;
}) {
  const doubled = [...items, ...items];
  const trackClass =
    row === "a"
      ? "testimonials-marquee-track testimonials-marquee-track--row-a"
      : "testimonials-marquee-track testimonials-marquee-track--row-b";

  return (
    <div className="testimonials-marquee-clip py-3">
      <div className={trackClass}>
        {doubled.map((t, idx) => {
          const quote = locField(t.text, locale);
          const name = locField(t.name, locale);
          const role = locField(t.role, locale);
          const company = locField(t.company, locale);
          const avatarUrl =
            typeof t.avatar === "string" && t.avatar.trim() ? t.avatar.trim() : "";
          const remote = /^https?:\/\//i.test(avatarUrl);

          return (
            <figure
              key={`${t.id}-${idx}`}
              className="group testimonial-card-marquee w-[min(100vw-2rem,340px)] shrink-0"
            >
              <div className="relative rounded-2xl bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.2)] transition-transform duration-300 ease-out group-hover:-translate-y-1">
                <FaQuoteLeft
                  className="pointer-events-none mb-3 text-[32px] text-[var(--color-accent)]"
                  aria-hidden
                />
                {data.showRating !== false ? (
                  <div className="mb-3">
                    <StarRow rating={t.rating} />
                  </div>
                ) : null}
                <blockquote className="line-clamp-3 text-base italic leading-relaxed text-slate-800">
                  {quote}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={name ? `${name}` : "Client"}
                      width={44}
                      height={44}
                      className="size-11 shrink-0 rounded-full object-cover"
                      unoptimized={!remote}
                    />
                  ) : (
                    <div
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-[var(--ds-color-accent-fg)]"
                      style={{ background: "var(--ds-color-accent)" }}
                      aria-hidden
                    >
                      {name.charAt(0) || "•"}
                    </div>
                  )}
                  <div className="min-w-0 text-left">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {name}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {role}
                      {company ? ` · ${company}` : ""}
                    </div>
                  </div>
                </figcaption>
              </div>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const locale = useLocale();
  const [data, setData] = useState<TestimonialsData | null>(null);

  useEffect(() => {
    fetch("/api/testimonials")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: TestimonialsData | null) => {
        if (d) setData(d);
      })
      .catch(() => {});
  }, []);

  const items = useMemo(() => {
    return (
      data?.testimonials?.filter(
        (t) => t.enabled !== false && t.approved !== false,
      ) ?? []
    ).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [data]);

  const featured = items[0];
  const forMarquee = useMemo(() => {
    if (items.length > 1) return items.slice(1);
    return items;
  }, [items]);

  const [rowA, rowB] = useMemo(() => {
    const a = forMarquee.filter((_, i) => i % 2 === 0);
    const b = forMarquee.filter((_, i) => i % 2 === 1);
    if (b.length === 0 && a.length > 1) {
      const mid = Math.ceil(a.length / 2);
      return [a.slice(0, mid), a.slice(mid)];
    }
    return [a, b];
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
              ? "Testimonials will appear here after migration."
              : locale === "ru"
                ? "Отзывы появятся после миграции."
                : "Rəylər migrasiyadan sonra görünəcək."}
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

      <div className="flex flex-col gap-2">
        {rowA.length > 0 ? (
          <MarqueeRow items={rowA} row="a" locale={locale} data={data} />
        ) : null}
        {rowB.length > 0 ? (
          <MarqueeRow items={rowB} row="b" locale={locale} data={data} />
        ) : null}
      </div>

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
