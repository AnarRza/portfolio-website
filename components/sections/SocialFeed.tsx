"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type L = { az: string; en: string; ru: string };

interface SocialLink {
  id: number; platform: string; url: string; label?: L;
  icon?: string; enabled: boolean; order: number;
}

interface SocialFeedData {
  title?: L; subtitle?: L; links?: SocialLink[];
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

const platformColors: Record<string, string> = {
  github: "hover:text-gray-900 dark:hover:text-white",
  linkedin: "hover:text-blue-600",
  twitter: "hover:text-sky-500",
  instagram: "hover:text-pink-500",
  youtube: "hover:text-red-500",
  facebook: "hover:text-blue-700",
};

export default function SocialFeed() {
  const locale = useLocale();
  const [data, setData] = useState<SocialFeedData | null>(null);

  useEffect(() => {
    fetch("/api/social")
      .then((r) => r.ok ? r.json() : null)
      .then((d: SocialFeedData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const links = data?.links?.filter((l) => l.enabled).sort((a, b) => a.order - b.order) ?? [];

  if (!data || links.length === 0) return null;

  return (
    <section id="social" className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          {loc(data?.title, locale) || "Sosial Şəbəkələr"}
        </h2>
        {data?.subtitle && (
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            {loc(data.subtitle, locale)}
          </p>
        )}
        <div className="flex flex-wrap justify-center gap-4">
          {links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 px-5 py-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm text-gray-500 dark:text-gray-400 font-medium transition-colors ${platformColors[link.platform.toLowerCase()] ?? "hover:text-primary"}`}
            >
              {link.icon && <span>{link.icon}</span>}
              <span>{link.label ? loc(link.label, locale) : link.platform}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
