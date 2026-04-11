

"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type ValuePropItem = {
  icon: string;
  title: L;
  desc: L;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function Card({
  item,
  locale,
  delay,
}: {
  item: ValuePropItem;
  locale: string;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });

  return (
    <div
      ref={ref}
      className={`rounded-2xl border border-border bg-white p-8 text-center shadow-ds transition-all duration-500 dark:bg-gray-800 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <span className="text-4xl">{item.icon}</span>
      <h3 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
        {loc(item.title, locale)}
      </h3>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        {loc(item.desc, locale)}
      </p>
    </div>
  );
}

export default function ValueProps({
  data,
  locale,
}: {
  data: ValuePropItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="bg-gray-50 py-20 dark:bg-gray-900/50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((item, i) => (
          <Card key={i} item={item} locale={locale} delay={i * 100} />
        ))}
      </div>
    </section>
  );
}
