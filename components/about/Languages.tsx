

"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type LanguageItem = {
  flag: string;
  name: L;
  level: string;
  percent: number;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

const LEVEL_LABELS: Record<string, Record<string, string>> = {
  native: { az: "Ana dil", en: "Native", ru: "Родной" },
  fluent: { az: "Səlis", en: "Fluent", ru: "Свободно" },
  professional: { az: "Peşəkar", en: "Professional", ru: "Профессионально" },
  basic: { az: "Əsas", en: "Basic", ru: "Базовый" },
};

export default function Languages({
  data,
  locale,
}: {
  data: LanguageItem[] | null;
  locale: string;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!data || data.length === 0) return null;

  return (
    <section ref={ref} className="py-16">
      <div className="mx-auto max-w-3xl px-4">
        <h2
          className={`mb-8 text-center text-2xl font-bold text-gray-900 transition-all duration-700 dark:text-white ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {locale === "az" ? "Dillər" : locale === "ru" ? "Языки" : "Languages"}
        </h2>
        <div className="space-y-5">
          {data.map((lang, i) => {
            const levelLabel =
              LEVEL_LABELS[lang.level]?.[locale] ??
              LEVEL_LABELS[lang.level]?.en ??
              lang.level;
            return (
              <div
                key={i}
                className={`transition-all duration-500 ${
                  isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                    <span className="text-lg">{lang.flag}</span>
                    {loc(lang.name, locale)}
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    {levelLabel} &middot; {lang.percent}%
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all ease-out"
                    style={{
                      width: isVisible ? `${lang.percent}%` : "0%",
                      transitionDuration: "1200ms",
                      transitionDelay: `${i * 150}ms`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
