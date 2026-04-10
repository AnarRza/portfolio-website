"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type L = { az: string; en: string; ru: string };

interface Skill {
  id: number; title: L; description: L;
  icon: string; iconColor: string; cardColor: string;
  enabled: boolean; order: number;
}

interface SkillsData {
  title?: L;
  skills?: Skill[];
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

export default function Skills() {
  const locale = useLocale();
  const [data, setData] = useState<SkillsData | null>(null);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.ok ? r.json() : null)
      .then((d: SkillsData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const skills = data?.skills?.filter((s) => s.enabled).sort((a, b) => a.order - b.order) ?? [];

  return (
    <section id="skills" className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {loc(data?.title, locale) || "Bacarıqlarım"}
          </h2>
        </div>

        {skills.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400">
            Admin paneldən bacarıqları əlavə edin.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow text-center"
              >
                <div
                  className="text-4xl mb-3 w-16 h-16 rounded-xl flex items-center justify-center mx-auto text-xl font-bold"
                  style={{ backgroundColor: skill.cardColor || "#f3f4f6", color: skill.iconColor }}
                >
                  {skill.icon}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {loc(skill.title, locale)}
                </h3>
                {skill.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {loc(skill.description, locale)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
