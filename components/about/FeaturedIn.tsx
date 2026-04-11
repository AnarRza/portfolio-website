// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: Press/media mentions with left border accent
// ⚡ WHY THIS APPROACH: useScrollReveal stagger, conditional render if data exists
// 🗄️ DB KEY: about.press
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type PressItem = {
  publication: string;
  title: L;
  date: string;
  quote?: L;
  url?: string;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function PressCard({
  item,
  locale,
  delay,
}: {
  item: PressItem;
  locale: string;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });
  const quoteText = loc(item.quote, locale);

  return (
    <div
      ref={ref}
      className={`border-l-4 border-primary bg-white py-4 pl-6 pr-4 shadow-ds-sm transition-all duration-500 dark:bg-gray-800 ${
        isVisible ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
      }`}
    >
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <span className="font-semibold text-gray-900 dark:text-white">
          {item.publication}
        </span>
        <span>&middot;</span>
        <span>{item.date}</span>
      </div>
      <h3 className="mt-1 font-medium text-gray-900 dark:text-white">
        {loc(item.title, locale)}
      </h3>
      {quoteText ? (
        <p className="mt-2 text-sm italic text-gray-500 dark:text-gray-400">
          &ldquo;{quoteText}&rdquo;
        </p>
      ) : null}
      {item.url ? (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
        >
          {locale === "az" ? "Oxu →" : locale === "ru" ? "Читать →" : "Read →"}
        </a>
      ) : null}
    </div>
  );
}

export default function FeaturedIn({
  data,
  locale,
}: {
  data: PressItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20">
      <div className="mx-auto max-w-4xl px-4">
        <h2 className="mb-10 text-center text-3xl font-bold text-gray-900 dark:text-white">
          {locale === "az"
            ? "Media-da"
            : locale === "ru"
              ? "В прессе"
              : "Featured In"}
        </h2>
        <div className="space-y-4">
          {data.map((item, i) => (
            <PressCard key={i} item={item} locale={locale} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}
