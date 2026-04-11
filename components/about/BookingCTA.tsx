

"use client";

import Link from "next/link";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type BookingData = {
  url?: string;
  heading?: L;
  subtitle?: L;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

export default function BookingCTA({
  data,
  locale,
}: {
  data: BookingData | null;
  locale: string;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const heading =
    loc(data?.heading, locale) ||
    (locale === "az"
      ? "Layihənizi müzakirə edək?"
      : locale === "ru"
        ? "Обсудим ваш проект?"
        : "Let's discuss your project?");

  const sub =
    loc(data?.subtitle, locale) ||
    (locale === "az"
      ? "Marketinq strategiyanızı gücləndirmək üçün hazıram."
      : locale === "ru"
        ? "Готов усилить вашу маркетинговую стратегию."
        : "Ready to empower your marketing strategy.");

  const hasBookingUrl = data?.url && data.url.trim().length > 0;

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-gradient-to-r from-primary via-accent to-primary py-20"
    >
      <div
        className={`relative mx-auto max-w-3xl px-4 text-center text-white transition-all duration-700 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <h2 className="text-3xl font-bold md:text-4xl">{heading}</h2>
        <p className="mt-4 text-lg text-white/80">{sub}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          {hasBookingUrl ? (
            <a
              href={data!.url!}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-on-colored btn-lg"
            >
              {locale === "az"
                ? "Pulsuz məsləhət al"
                : locale === "ru"
                  ? "Получить консультацию"
                  : "Book a free call"}
            </a>
          ) : (
            <Link
              href={`/${locale}/#contact`}
              className="btn-on-colored btn-lg"
            >
              {locale === "az" ? "Əlaqə" : locale === "ru" ? "Контакт" : "Contact"}
            </Link>
          )}
          <Link href={`/${locale}/blog`} className="btn-ghost-on-colored btn-lg">
            {locale === "az" ? "Bloq" : locale === "ru" ? "Блог" : "Blog"}
          </Link>
        </div>
      </div>
    </section>
  );
}
