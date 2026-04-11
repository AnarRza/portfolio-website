// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🔍 WHY THIS EXISTS: About-page-specific FAQ accordion
// ⚡ WHY THIS APPROACH: Simple accordion, no categories — cleaner than homepage FAQ
// 🗄️ DB KEY: about.faq
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import { useState } from "react";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type AboutFaqItem = {
  question: L;
  answer: L;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function AccordionItem({
  item,
  locale,
  index,
}: {
  item: AboutFaqItem;
  locale: string;
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({
    delay: index * 60,
  });

  return (
    <div
      ref={ref}
      className={`border-b border-border transition-all duration-500 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-5 text-left"
      >
        <span className="pr-4 font-medium text-gray-900 dark:text-white">
          {loc(item.question, locale)}
        </span>
        <span
          className={`shrink-0 text-primary transition-transform duration-200 ${
            open ? "rotate-45" : ""
          }`}
        >
          +
        </span>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${
          open ? "max-h-96 pb-5" : "max-h-0"
        }`}
      >
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          {loc(item.answer, locale)}
        </p>
      </div>
    </div>
  );
}

export default function AboutFaq({
  data,
  locale,
}: {
  data: AboutFaqItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="mb-10 text-center text-3xl font-bold text-gray-900 dark:text-white">
          {locale === "az"
            ? "Tez-tez verilən suallar"
            : locale === "ru"
              ? "Часто задаваемые вопросы"
              : "Frequently asked questions"}
        </h2>
        <div>
          {data.map((item, i) => (
            <AccordionItem key={i} item={item} locale={locale} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
