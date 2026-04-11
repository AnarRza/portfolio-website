

"use client";

import Image from "next/image";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

export type CertificationItem = {
  name: L;
  issuer: string;
  date: string;
  icon: string;
  image: string;
  credential_url: string;
  color: string;
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function CertCard({
  item,
  locale,
  delay,
}: {
  item: CertificationItem;
  locale: string;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });
  const accent = item.color || "#4285F4";

  return (
    <div
      ref={ref}
      className={`flex min-w-[260px] flex-col rounded-2xl border border-border bg-white p-6 shadow-ds-sm transition-all duration-500 dark:bg-gray-800 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <div className="mb-4 flex items-center gap-3">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.issuer}
            width={40}
            height={40}
            unoptimized
            className="h-10 w-10 rounded object-contain"
          />
        ) : (
          <span
            className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
            style={{ backgroundColor: `${accent}20`, color: accent }}
          >
            {item.icon}
          </span>
        )}
        <div
          className="h-8 w-1 rounded-full"
          style={{ backgroundColor: accent }}
        />
      </div>
      <h3 className="font-semibold text-gray-900 dark:text-white">
        {loc(item.name, locale)}
      </h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {item.issuer} &middot; {item.date}
      </p>
      {item.credential_url ? (
        <a
          href={item.credential_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto pt-4 text-sm font-medium transition-colors hover:underline"
          style={{ color: accent }}
        >
          {locale === "az" ? "Doğrula →" : locale === "ru" ? "Проверить →" : "Verify →"}
        </a>
      ) : null}
    </div>
  );
}

export default function Certifications({
  data,
  locale,
}: {
  data: CertificationItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-10 text-center text-3xl font-bold text-gray-900 dark:text-white">
          {locale === "az"
            ? "Sertifikatlar & Mükafatlar"
            : locale === "ru"
              ? "Сертификаты и награды"
              : "Certifications & Awards"}
        </h2>
        {/* Mobile: horizontal scroll, Desktop: grid */}
        <div className="flex gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible">
          {data.map((item, i) => (
            <CertCard key={i} item={item} locale={locale} delay={i * 80} />
          ))}
        </div>
      </div>
    </section>
  );
}
