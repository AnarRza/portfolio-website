"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

type L = { az: string; en: string; ru: string };

interface Project {
  id: number; title: L; category: L; description: L;
  imageUrl?: string; projectUrl?: string; tags?: string[];
  enabled: boolean; order: number;
}

interface ProjectsData {
  title?: L; subtitle?: L; projects?: Project[];
}

function loc(obj: L | undefined, locale: string): string {
  if (!obj) return "";
  return obj[locale as keyof L] ?? obj.az ?? "";
}

export default function Projects() {
  const locale = useLocale();
  const [data, setData] = useState<ProjectsData | null>(null);

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.ok ? r.json() : null)
      .then((d: ProjectsData | null) => { if (d) setData(d); })
      .catch(() => {});
  }, []);

  const projects = data?.projects?.filter((p) => p.enabled).sort((a, b) => a.order - b.order) ?? [];

  if (!data || projects.length === 0) return null;

  return (
    <section id="projects" className="py-20 px-4 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {loc(data?.title, locale) || "Layihələr"}
          </h2>
          {data?.subtitle && (
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              {loc(data.subtitle, locale)}
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project) => (
            <article
              key={project.id}
              className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow group"
            >
              {project.imageUrl && (
                <div className="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <img
                    src={project.imageUrl}
                    alt={loc(project.title, locale)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="p-6">
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  {loc(project.category, locale)}
                </span>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1 mb-2">
                  {loc(project.title, locale)}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {loc(project.description, locale)}
                </p>
                {project.tags && project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {project.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {project.projectUrl && (
                  <a
                    href={project.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-4 text-sm text-primary hover:underline font-medium"
                  >
                    Layihəyə bax →
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
