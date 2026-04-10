"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type L = { az: string; en: string; ru: string };

interface TimelineItem {
  id: number; year: string; title: L; company: L; description: L;
  type: "work" | "education" | "achievement";
  enabled: boolean; order: number;
}

interface TimelineData {
  title?: L; items?: TimelineItem[];
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

const typeColors: Record<string, string> = {
  work: "bg-blue-500",
  education: "bg-green-500",
  achievement: "bg-purple-500",
};

export default function Timeline() {
  const locale = useLocale();
  const [data, setData] = useState<TimelineData | null>(null);

  useEffect(() => {
    fetch("/api/timeline")
      .then((r) => r.ok ? r.json() : null)
      .then((d: TimelineData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const items = data?.items?.filter((i) => i.enabled).sort((a, b) => a.order - b.order) ?? [];

  if (!data || items.length === 0) return null;

  return (
    <section id="timeline" className="py-20 px-4">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {loc(data?.title, locale) || "Karyera Yolum"}
          </h2>
        </div>

        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
          <div className="space-y-8">
            {items.map((item) => (
              <div key={item.id} className="relative flex gap-6">
                <div className={`flex-shrink-0 w-4 h-4 rounded-full mt-1.5 ml-6 ring-4 ring-white dark:ring-gray-900 ${typeColors[item.type] ?? "bg-gray-400"}`} />
                <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4 mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {loc(item.title, locale)}
                    </h3>
                    <span className="text-sm text-primary font-medium flex-shrink-0">{item.year}</span>
                  </div>
                  {item.company && (
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                      {loc(item.company, locale)}
                    </p>
                  )}
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                    {loc(item.description, locale)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
