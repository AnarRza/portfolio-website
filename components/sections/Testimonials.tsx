"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type L = { az: string; en: string; ru: string };

interface Testimonial {
  id: number; name: L; role: L; company: L; text: L;
  rating: number; avatar?: string; enabled: boolean; order: number; approved: boolean;
}

interface TestimonialsData {
  title?: L; subtitle?: L;
  testimonials?: Testimonial[];
  showRating?: boolean;
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

export default function Testimonials() {
  const locale = useLocale();
  const [data, setData] = useState<TestimonialsData | null>(null);

  useEffect(() => {
    fetch("/api/testimonials")
      .then((r) => r.ok ? r.json() : null)
      .then((d: TestimonialsData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const items = data?.testimonials?.filter((t) => t.enabled && t.approved).sort((a, b) => a.order - b.order) ?? [];

  if (!data || items.length === 0) return null;

  return (
    <section id="testimonials" className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {loc(data?.title, locale) || "Müştəri Rəyləri"}
          </h2>
          {data?.subtitle && (
            <p className="text-lg text-gray-600 dark:text-gray-300">
              {loc(data.subtitle, locale)}
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((t) => (
            <div
              key={t.id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm"
            >
              {data.showRating && (
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < t.rating ? "text-yellow-400" : "text-gray-300"}>★</span>
                  ))}
                </div>
              )}
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6 italic">
                "{loc(t.text, locale)}"
              </p>
              <div className="flex items-center gap-3">
                {t.avatar ? (
                  <img src={t.avatar} alt={loc(t.name, locale)} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {loc(t.name, locale).charAt(0)}
                  </div>
                )}
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-sm">
                    {loc(t.name, locale)}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {loc(t.role, locale)}{loc(t.company, locale) && `, ${loc(t.company, locale)}`}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
