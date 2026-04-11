

"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

type L = { az?: string; en?: string; ru?: string };

type HardSkill = { name: L; percent: number };
type SoftSkill = { icon: string; name: L };

export type SkillsData = {
  hard?: HardSkill[];
  soft?: SoftSkill[];
};

function loc(l: L | undefined, locale: string): string {
  if (!l) return "";
  return l[locale as keyof L] ?? l.az ?? "";
}

function SkillBar({
  skill,
  locale,
  active,
  delay,
}: {
  skill: HardSkill;
  locale: string;
  active: boolean;
  delay: number;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-200">{loc(skill.name, locale)}</span>
        <span className="font-semibold text-primary">{skill.percent}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-gray-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all ease-out"
          style={{
            width: active ? `${skill.percent}%` : "0%",
            transitionDuration: "1200ms",
            transitionDelay: `${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}

export default function SkillsSection({
  data,
  locale,
}: {
  data: SkillsData | null;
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
          {locale === "az" ? "Bacarıqlarım" : locale === "ru" ? "Мои навыки" : "My Skills"}
        </h2>

        <div className="grid gap-12 md:grid-cols-2">
          {data.hard && data.hard.length > 0 ? (
            <div className="space-y-5">
              <h3 className="mb-4 text-lg font-semibold text-primary">
                {locale === "az" ? "Texniki bacarıqlar" : locale === "ru" ? "Технические навыки" : "Hard Skills"}
              </h3>
              {data.hard.map((s, i) => (
                <SkillBar key={i} skill={s} locale={locale} active={isVisible} delay={i * 150} />
              ))}
            </div>
          ) : null}

          {data.soft && data.soft.length > 0 ? (
            <div>
              <h3 className="mb-4 text-lg font-semibold text-primary">
                {locale === "az" ? "Yumşaq bacarıqlar" : locale === "ru" ? "Гибкие навыки" : "Soft Skills"}
              </h3>
              <div className="flex flex-wrap gap-3">
                {data.soft.map((s, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center gap-2 rounded-full border border-gray-700 bg-gray-800 px-4 py-2 text-sm transition-all duration-500 ${
                      isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                    }`}
                    style={{ transitionDelay: `${i * 100}ms` }}
                  >
                    <span className="text-lg">{s.icon}</span>
                    {loc(s.name, locale)}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
