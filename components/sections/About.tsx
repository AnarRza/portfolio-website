"use client";

import React, { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type Localized = { az: string; en: string; ru: string };

interface AboutPayload {
  hero?: {
    title?: Localized;
    subtitle?: Localized;
    description?: Localized;
    image?: string;
    backgroundColor?: string;
  };
}

const DESCRIPTION_FALLBACK: Record<string, string> = {
  az: "Marketinq strategiyası, brendinqin inkişafı və ölçülən nəticələr üzrə ixtisaslaşmış marketinq mütəxəssisiyəm.",
  en: "I specialize in marketing strategy, brand development, and measurable results.",
  ru: "Специализируюсь на маркетинговой стратегии, развитии бренда и измеримых результатах.",
};

export default function About() {
  const locale = useLocale() as keyof Localized;
  const [data, setData] = useState<AboutPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/about")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: AboutPayload | null) => {
        if (!cancelled && json) setData(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const hero = data?.hero;
  const title = hero?.title?.[locale] ?? "";
  const subtitle = hero?.subtitle?.[locale] ?? "";
  const descriptionRaw = hero?.description?.[locale] ?? "";
  const descriptionTrim = descriptionRaw.trim();
  const description =
    descriptionTrim ||
    (data?.hero ? DESCRIPTION_FALLBACK[locale] ?? DESCRIPTION_FALLBACK.az : "");

  return (
    <section id="about" className="scroll-mt-24 px-4 py-16">
      <div className="mx-auto max-w-4xl">
        {title ? <h2 className="marketing-section-h2">{title}</h2> : null}
        {subtitle ? (
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">{subtitle}</p>
        ) : null}
        {description ? (
          <p className="mt-6 whitespace-pre-wrap text-gray-600 dark:text-gray-300">
            {description}
          </p>
        ) : null}
        {!data ? (
          <p className="text-gray-500 dark:text-gray-400">
            About content is loading or not configured yet.
          </p>
        ) : null}
      </div>
    </section>
  );
}
