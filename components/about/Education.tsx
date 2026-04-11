

"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type EducationItem = {
  icon: string;
  degree: L;
  institution: string;
  years: string;
  field: L;
  desc?: L;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function EduCard({
  item,
  locale,
  delay,
}: {
  item: EducationItem;
  locale: string;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });
  const descText = loc(item.desc, locale);

  return (
    <div
      ref={ref}
      className={`flex gap-4 rounded-2xl border border-border bg-white p-6 shadow-ds-sm transition-all duration-500 dark:bg-gray-800 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <span className="mt-1 text-3xl">{item.icon}</span>
      <div className="min-w-0">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          {loc(item.degree, locale)}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {item.institution} &middot; {item.years}
        </p>
        <p className="mt-1 text-sm text-primary">{loc(item.field, locale)}</p>
        {descText ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {descText}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default function Education({
  data,
  locale,
}: {
  data: EducationItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-10 text-center text-3xl font-bold text-gray-900 dark:text-white">
          {locale === "az" ? "Təhsil" : locale === "ru" ? "Образование" : "Education"}
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.map((item, i) => (
            <EduCard key={i} item={item} locale={locale} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}
