"use client";

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";

type L = { az?: string; en?: string; ru?: string };

type FaqCategory = "services" | "payment" | "timelines";

export interface FAQItemInput {
  id: number;
  question: L;
  answer: L;
  enabled?: boolean;
  order?: number;
  category?: string;
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? obj.en ?? obj.ru ?? "";
}

const TAB_DEF: {
  id: FaqCategory | "all";
  az: string;
  en: string;
  ru: string;
}[] = [
  { id: "all", az: "Hamısı", en: "All", ru: "Все" },
  { id: "services", az: "Xidmətlər", en: "Services", ru: "Услуги" },
  { id: "payment", az: "Ödəniş", en: "Payment", ru: "Оплата" },
  { id: "timelines", az: "Müddətlər", en: "Timelines", ru: "Сроки" },
];

function tabLabel(id: FaqCategory | "all", locale: string): string {
  const row = TAB_DEF.find((t) => t.id === id);
  if (!row) return "";
  return locale === "en" ? row.en : locale === "ru" ? row.ru : row.az;
}

function normalizeCategory(c?: string): FaqCategory {
  if (c === "payment" || c === "timelines") return c;
  return "services";
}

export default function FAQ({
  items: itemsProp,
  title,
  subtitle,
}: {
  items: FAQItemInput[];
  title?: L;
  subtitle?: L;
}) {
  const locale = useLocale();
  const [openId, setOpenId] = useState<number | null>(null);
  const [tab, setTab] = useState<FaqCategory | "all">("all");
  const [query, setQuery] = useState("");

  const baseItems = useMemo(() => {
    return (itemsProp ?? [])
      .filter((i) => i.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [itemsProp]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseItems.filter((item) => {
      const cat = normalizeCategory(item.category);
      if (tab !== "all" && cat !== tab) return false;
      if (!q) return true;
      const qText = `${loc(item.question, locale)} ${loc(item.answer, locale)}`.toLowerCase();
      return qText.includes(q);
    });
  }, [baseItems, tab, query, locale]);

  const searchPlaceholder =
    locale === "en"
      ? "Search questions…"
      : locale === "ru"
        ? "Поиск по вопросам…"
        : "Suallarda axtar…";

  const heading =
    loc(title, locale) ||
    (locale === "en" ? "FAQ" : locale === "ru" ? "Вопросы" : "Tez-tez verilən suallar");

  if (baseItems.length === 0) {
    return (
      <section id="faq" className="border-y border-[#E2E8F0] bg-[#F8FAFC] py-20 px-4 dark:border-slate-800 dark:bg-zinc-900/40">
        <div className="mx-auto max-w-3xl rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center dark:border-slate-600 dark:bg-zinc-900">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{heading}</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            {locale === "en"
              ? "FAQ entries will show here once configured."
              : locale === "ru"
                ? "FAQ появится после настройки."
                : "FAQ admin-dən əlavə olunduqda burada görünəcək."}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="faq" className="border-y border-[#E2E8F0] bg-[#F8FAFC] py-20 px-4 dark:border-slate-800 dark:bg-zinc-900/40">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <h2 className="mb-3 text-4xl font-bold text-gray-900 dark:text-white">{heading}</h2>
          {(subtitle && loc(subtitle, locale)) ? (
            <p className="text-lg text-gray-600 dark:text-gray-300">{loc(subtitle, locale)}</p>
          ) : null}
        </div>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap justify-center gap-2 sm:justify-start"
            role="tablist"
            aria-label="FAQ categories"
          >
            {TAB_DEF.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => {
                  setTab(t.id);
                  setOpenId(null);
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-fg)]"
                    : "bg-white text-gray-700 shadow-sm ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-zinc-800 dark:text-gray-200 dark:ring-slate-600 dark:hover:bg-zinc-700"
                }`}
              >
                {tabLabel(t.id, locale)}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="faq-search">
            {searchPlaceholder}
          </label>
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm outline-none ring-[var(--ds-color-accent)] placeholder:text-gray-400 focus:ring-2 dark:border-slate-600 dark:bg-zinc-900 dark:text-white sm:max-w-xs"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400">
            {locale === "en"
              ? "No matches."
              : locale === "ru"
                ? "Ничего не найдено."
                : "Uyğun sual tapılmadı."}
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const open = openId === item.id;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-slate-700"
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold text-gray-900 transition-colors hover:text-[var(--ds-color-accent)] dark:text-white"
                    onClick={() => setOpenId(open ? null : item.id)}
                    aria-expanded={open}
                  >
                    <span>{loc(item.question, locale)}</span>
                    <span
                      className={`flex-shrink-0 text-xl transition-transform duration-300 ${
                        open ? "rotate-45" : ""
                      }`}
                      aria-hidden
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="px-6 pb-5 leading-relaxed text-gray-600 dark:text-gray-300">
                        {loc(item.answer, locale)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
