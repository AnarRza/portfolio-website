
"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type AchievementItem = {
  number: string;
  label: L;
  detail: L;
  icon: string;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function AchievementCard({
  item,
  locale,
  delay,
}: {
  item: AchievementItem;
  locale: string;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });

  return (
    <div
      ref={ref}
      className={`rounded-2xl border border-border bg-white p-6 text-center shadow-ds transition-all duration-500 dark:bg-gray-800 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <span className="text-3xl">{item.icon}</span>
      <p className="mt-3 text-3xl font-bold text-primary">{item.number}</p>
      <p className="mt-1 font-semibold text-gray-900 dark:text-white">
        {loc(item.label, locale)}
      </p>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {loc(item.detail, locale)}
      </p>
    </div>
  );
}

export default function AchievementsTimeline({
  data,
  locale,
}: {
  data: AchievementItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-12 text-center text-3xl font-bold text-gray-900 dark:text-white">
          {locale === "az" ? "Nailiyyətlər" : locale === "ru" ? "Достижения" : "Achievements"}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.map((item, i) => (
            <AchievementCard key={i} item={item} locale={locale} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}
