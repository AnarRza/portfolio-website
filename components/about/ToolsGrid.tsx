
"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

export type ToolItem = {
  name: string;
  icon: string;
  level: string;
};

const LEVEL_BADGE: Record<string, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300" },
  intermediate: { label: "Intermediate", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" },
  advanced: { label: "Advanced", color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" },
  expert: { label: "Expert", color: "bg-primary/10 text-primary" },
};

function ToolCard({
  tool,
  delay,
}: {
  tool: ToolItem;
  delay: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ delay });
  const badge = LEVEL_BADGE[tool.level] ?? LEVEL_BADGE.intermediate;

  return (
    <div
      ref={ref}
      className={`flex flex-col items-center rounded-xl border border-border bg-white p-6 text-center shadow-ds-sm transition-all duration-500 dark:bg-gray-800 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <span className="text-3xl">{tool.icon}</span>
      <p className="mt-3 font-semibold text-gray-900 dark:text-white">
        {tool.name}
      </p>
      <span
        className={`mt-2 rounded-full px-3 py-0.5 text-xs font-medium ${badge.color}`}
      >
        {badge.label}
      </span>
    </div>
  );
}

export default function ToolsGrid({
  data,
  locale,
}: {
  data: ToolItem[] | null;
  locale: string;
}) {
  if (!data || data.length === 0) return null;

  return (
    <section className="bg-gray-50 py-20 dark:bg-gray-900/50">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mb-12 text-center text-3xl font-bold text-gray-900 dark:text-white">
          {locale === "az" ? "İstifadə etdiyim alətlər" : locale === "ru" ? "Мои инструменты" : "Tools I Use"}
        </h2>
        <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {data.map((tool, i) => (
            <ToolCard key={i} tool={tool} delay={i * 60} />
          ))}
        </div>
      </div>
    </section>
  );
}
