

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };
type Stat = { number: string; label: L };

export type AboutHeroData = {
  headline?: L;
  /** Legacy / alternate CMS field — mapped to headline in UI */
  title?: L;
  subtitle?: L;
  bio?: L;
  /** Legacy / alternate CMS field — mapped to bio in UI */
  description?: L;
  cv_url?: string;
  image?: string;
  photo?: string;
  stats?: Stat[] | { years?: string; projects?: string; satisfaction?: string; traffic?: string };
  availability_status?: "open" | "limited" | "closed";
  availability_text?: L;
};

/** After `normalizeStats`, `stats` is always a `Stat[]` (see render logic). */
type AboutHeroViewModel = Omit<AboutHeroData, "stats"> & { stats: Stat[] };

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function useCountUp(target: number, active: boolean): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let start: number | null = null;
    let frame = 0;
    const step = (t: number) => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / 1500);
      setV(Math.floor(target * p));
      if (p < 1) frame = requestAnimationFrame(step);
      else setV(target);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, active]);
  return v;
}

function StatCounter({ stat, locale, active }: { stat: Stat; locale: string; active: boolean }) {
  const numStr = stat.number;
  const numericPart = parseInt(numStr.replace(/[^0-9]/g, ""), 10) || 0;
  const suffix = numStr.replace(/[0-9]/g, "");
  const animated = useCountUp(numericPart, active);

  return (
    <div className="text-center">
      <p className="text-3xl font-bold text-white md:text-4xl">
        {animated}{suffix}
      </p>
      <p className="mt-1 text-sm text-gray-300">{loc(stat.label, locale)}</p>
    </div>
  );
}

export default function AboutHero({
  data,
  locale,
}: {
  data: AboutHeroData | null;
  locale: string;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();



  const normalizeStats = (
    stats: AboutHeroData["stats"] | undefined,
  ): Stat[] => {
    if (Array.isArray(stats)) return stats;
    if (!stats || typeof stats !== "object") {
      return [
        { number: "5+", label: { az: "İl təcrübə", en: "Years exp", ru: "Лет опыта" } },
        { number: "30+", label: { az: "Layihə", en: "Projects", ru: "Проектов" } },
        { number: "127%", label: { az: "Trafik artımı", en: "Traffic growth", ru: "Рост трафика" } },
      ];
    }
    // Object format → array format
    const obj = stats as {
      years?: string;
      projects?: string;
      satisfaction?: string;
      traffic?: string;
    };
    const result: Stat[] = [];
    if (obj.years) result.push({ number: obj.years, label: { az: "İl təcrübə", en: "Years exp", ru: "Лет опыта" } });
    if (obj.projects) result.push({ number: obj.projects, label: { az: "Layihə", en: "Projects", ru: "Проектов" } });
    if (obj.satisfaction) result.push({ number: obj.satisfaction, label: { az: "Məmnunluq", en: "Satisfaction", ru: "Удовлетворённость" } });
    if (obj.traffic) result.push({ number: obj.traffic, label: { az: "Trafik artımı", en: "Traffic growth", ru: "Рост трафика" } });
    return result.length > 0 ? result : [
      { number: "5+", label: { az: "İl təcrübə", en: "Years exp", ru: "Лет опыта" } },
      { number: "30+", label: { az: "Layihə", en: "Projects", ru: "Проектов" } },
      { number: "127%", label: { az: "Trafik artımı", en: "Traffic growth", ru: "Рост трафика" } },
    ];
  };

  // Normalize hero data: handle old + new formats + fallbacks
  const heroData: AboutHeroViewModel = {
    headline: data?.headline || data?.title || { az: "Biznesinizi data əsaslı strategiyalar ilə böyüdürəm", en: "I grow your business with data-driven strategies", ru: "Развиваю ваш бизнес на основе данных" },
    subtitle: data?.subtitle || { az: "5+ il ərzində ölçülən marketinq nəticələri", en: "5+ years of measurable marketing results", ru: "5+ лет измеримых результатов" },
    bio: data?.bio || data?.description || { az: "Rəqəmsal marketinq sahəsində təcrübə", en: "Experience in digital marketing", ru: "Опыт цифрового маркетинга" },
    cv_url: data?.cv_url || "",
    image: data?.image || data?.photo || "",
    stats: normalizeStats(data?.stats),
    availability_status: data?.availability_status || "open",
    availability_text: data?.availability_text || { az: "Yeni layihələr üçün açıqam", en: "Available for new projects", ru: "Доступен для новых проектов" },
  };

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-gray-900 py-20 text-white md:py-28"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/10" />
      <div
        className={`relative mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 md:flex-row md:gap-16 transition-all duration-700 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        {heroData.image ? (
          <div className="shrink-0">
            <Image
            src={heroData.image}
            alt={loc(heroData.headline, locale)}
              width={320}
              height={320}
              unoptimized
              className="h-56 w-56 rounded-2xl object-cover shadow-2xl ring-4 ring-white/10 md:h-72 md:w-72"
            />
          </div>
        ) : null}
        <div className="flex-1 text-center md:text-left">
          {heroData.availability_status ? (
            <span
              className={`mb-3 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold ${
                heroData.availability_status === "open"
                  ? "bg-green-500/20 text-green-300"
                  : heroData.availability_status === "limited"
                    ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-red-500/20 text-red-300"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${
                heroData.availability_status === "open"
                  ? "bg-green-400"
                  : heroData.availability_status === "limited"
                    ? "bg-yellow-400"
                    : "bg-red-400"
              }`} />
              {loc(heroData.availability_text, locale) ||
                (heroData.availability_status === "open"
                  ? (locale === "az" ? "Yeni layihələr üçün açıqam" : locale === "ru" ? "Открыт для новых проектов" : "Open for new projects")
                  : heroData.availability_status === "limited"
                    ? (locale === "az" ? "Məhdud imkanlar" : locale === "ru" ? "Ограниченные возможности" : "Limited availability")
                    : (locale === "az" ? "Hazırda dolu" : locale === "ru" ? "Сейчас занят" : "Currently unavailable"))}
            </span>
          ) : null}
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">
            {loc(heroData.subtitle, locale)}
          </p>
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">
            {loc(heroData.headline, locale)}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-gray-300">
            {loc(heroData.bio, locale)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#contact" className="btn-primary">
              {locale === "az" ? "Əlaqə" : locale === "ru" ? "Контакт" : "Contact"}
            </a>
            {heroData.cv_url ? (
              <a
                href={heroData.cv_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-dark"
              >
                {locale === "az" ? "CV yüklə" : locale === "ru" ? "Скачать CV" : "Download CV"}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      {heroData.stats && heroData.stats.length > 0 ? (
        <div className="relative mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-8 px-4 md:grid-cols-3">
          {heroData.stats.map((s, i) => (
            <StatCounter key={i} stat={s} locale={locale} active={isVisible} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
