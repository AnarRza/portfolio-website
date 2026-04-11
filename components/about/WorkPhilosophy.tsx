
"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

type Principle = {
  icon: string;
  title: L;
  desc: L;
};

export type PhilosophyData = {
  quote?: L;
  author?: string;
  principles?: Principle[];
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function PrincipleCard({
  item,
  locale,
  delay,
}: {
  item: Principle;
  locale: string;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });

  return (
    <div
      ref={ref}
      className={`rounded-xl border border-gray-700 bg-gray-800/50 p-6 transition-all duration-500 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <span className="text-2xl">{item.icon}</span>
      <h3 className="mt-3 font-bold text-white">{loc(item.title, locale)}</h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">
        {loc(item.desc, locale)}
      </p>
    </div>
  );
}

export default function WorkPhilosophy({
  data,
  locale,
}: {
  data: PhilosophyData | null;
  locale: string;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!data) return null;

  return (
    <section ref={ref} className="bg-gray-900 py-20 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <h2
          className={`mb-12 text-center text-3xl font-bold transition-all duration-700 ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
          }`}
        >
          {locale === "az" ? "İş fəlsəfəm" : locale === "ru" ? "Моя философия" : "My Philosophy"}
        </h2>

        {data.quote ? (
          <blockquote
            className={`mx-auto mb-12 max-w-3xl text-center transition-all duration-700 delay-100 ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <p className="text-xl italic leading-relaxed text-gray-300 md:text-2xl">
              &ldquo;{loc(data.quote, locale)}&rdquo;
            </p>
            {data.author ? (
              <cite className="mt-4 block text-sm font-medium text-primary not-italic">
                — {data.author}
              </cite>
            ) : null}
          </blockquote>
        ) : null}

        {data.principles && data.principles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {data.principles.map((p, i) => (
              <PrincipleCard key={i} item={p} locale={locale} delay={i * 100} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
