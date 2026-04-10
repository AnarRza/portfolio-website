"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import Link from "next/link";

type L = { az: string; en: string; ru: string };

interface HeroData {
  profile: { name: string; yearsExperience?: number; projectsCompleted?: number };
  content: {
    title?: L; subtitle?: L; bio?: L;
    ctaPrimary?: L; ctaSecondary?: L;
    ctaPrimaryUrl?: string; ctaSecondaryUrl?: string;
  };
  socialMedia?: { github?: string; linkedin?: string; twitter?: string };
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

export default function Hero() {
  const locale = useLocale();
  const [data, setData] = useState<HeroData | null>(null);

  useEffect(() => {
    fetch("/api/hero")
      .then((r) => r.ok ? r.json() : null)
      .then((d: HeroData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const content = data?.content;
  const profile = data?.profile;
  const social = data?.socialMedia;

  return (
    <section id="hero" className="relative min-h-screen flex items-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-blue-950 px-4 pt-20 pb-16">
      <div className="mx-auto max-w-4xl w-full text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Açıq işə hazıram
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">
          {profile?.name || "Ad Soyad"}
        </h1>

        <p className="text-2xl md:text-3xl font-medium text-primary mb-4">
          {loc(content?.title, locale) || "Veb Developer"}
        </p>

        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8 leading-relaxed">
          {loc(content?.bio, locale) || loc(content?.subtitle, locale)}
        </p>

        {(profile?.yearsExperience || profile?.projectsCompleted) && (
          <div className="flex justify-center gap-8 mb-10">
            {profile.yearsExperience && (
              <div>
                <div className="text-3xl font-bold text-primary">{profile.yearsExperience}+</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">İl Təcrübə</div>
              </div>
            )}
            {profile.projectsCompleted && (
              <div>
                <div className="text-3xl font-bold text-primary">{profile.projectsCompleted}+</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Tamamlanmış Layihə</div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
          <Link
            href={content?.ctaPrimaryUrl || "#projects"}
            className="btn-primary px-8 py-3 rounded-xl text-base font-semibold"
          >
            {loc(content?.ctaPrimary, locale) || "Layihələri Gör"}
          </Link>
          <Link
            href={`/${locale}${content?.ctaSecondaryUrl || "/contact"}`}
            className="px-8 py-3 rounded-xl border-2 border-primary text-primary hover:bg-primary hover:text-white transition-colors text-base font-semibold"
          >
            {loc(content?.ctaSecondary, locale) || "Əlaqə"}
          </Link>
        </div>

        {social && Object.entries(social).some(([, v]) => v) && (
          <div className="flex justify-center gap-4">
            {social.github && (
              <a href={social.github} target="_blank" rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm">
                GitHub
              </a>
            )}
            {social.linkedin && (
              <a href={social.linkedin} target="_blank" rel="noopener noreferrer"
                className="text-gray-500 hover:text-blue-600 transition-colors text-sm">
                LinkedIn
              </a>
            )}
            {social.twitter && (
              <a href={social.twitter} target="_blank" rel="noopener noreferrer"
                className="text-gray-500 hover:text-sky-500 transition-colors text-sm">
                Twitter
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
