"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type L = { az: string; en: string; ru: string };

interface FAQItem {
  id: number; question: L; answer: L;
  enabled: boolean; order: number;
}

interface FAQData {
  title?: L; subtitle?: L; items?: FAQItem[];
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

export default function FAQ() {
  const locale = useLocale();
  const [data, setData] = useState<FAQData | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/faq")
      .then((r) => r.ok ? r.json() : null)
      .then((d: FAQData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const items = data?.items?.filter((i) => i.enabled).sort((a, b) => a.order - b.order) ?? [];

  if (!data || items.length === 0) return null;

  return (
    <section id="faq" className="py-20 px-4">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {loc(data?.title, locale) || "Tez-tez verilən suallar"}
          </h2>
          {data?.subtitle && (
            <p className="text-lg text-gray-600 dark:text-gray-300">
              {loc(data.subtitle, locale)}
            </p>
          )}
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm"
            >
              <button
                className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-semibold text-gray-900 dark:text-white hover:text-primary transition-colors"
                onClick={() => setOpenId(openId === item.id ? null : item.id)}
                aria-expanded={openId === item.id}
              >
                <span>{loc(item.question, locale)}</span>
                <span className={`flex-shrink-0 text-xl transition-transform duration-200 ${openId === item.id ? "rotate-45" : ""}`}>+</span>
              </button>
              {openId === item.id && (
                <div className="px-6 pb-5 text-gray-600 dark:text-gray-300 leading-relaxed">
                  {loc(item.answer, locale)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
