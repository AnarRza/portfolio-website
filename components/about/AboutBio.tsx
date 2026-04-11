
"use client";

import Image from "next/image";

import { useScrollReveal } from "@/hooks/useScrollReveal";

import type { AboutHeroData } from "./AboutHero";

type L = { az?: string; en?: string; ru?: string };

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

export default function AboutBio({
  data,
  locale,
}: {
  data: AboutHeroData | null;
  locale: string;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  // Fallback bio text if data is empty
  const fallbackBio = {
    az: "Rəqəmsal marketinq sahəsində 7+ il təcrübə ilə brendlərə böyümə strategiyası təklif edirəm.",
    en: "With 7+ years in digital marketing, I offer growth strategies to brands.",
    ru: "С 7+ годами в цифровом маркетинге предлагаю стратегии роста брендам.",
  };

  const bioText = data && loc(data.bio, locale) ? loc(data.bio, locale) : loc(fallbackBio, locale);

  return (
    <section ref={ref} className="py-20">
      <div
        className={`mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 md:flex-row transition-all duration-700 ${
          isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            {locale === "az" ? "Kim mənəm?" : locale === "ru" ? "Кто я?" : "Who am I?"}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
            {bioText}
          </p>
          {data?.cv_url ? (
            <a
              href={data.cv_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-6"
            >
              {locale === "az" ? "CV yüklə" : locale === "ru" ? "Скачать CV" : "Download CV"}
            </a>
          ) : null}
        </div>
        {data?.image ? (
          <div className="shrink-0">
            <Image
              src={data.image}
              alt="Bio"
              width={400}
              height={400}
              unoptimized
              className="h-72 w-72 rounded-2xl object-cover shadow-xl"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
