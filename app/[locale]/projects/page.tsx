import type { Metadata } from "next";
import { getTranslations } from 'next-intl/server';

import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'projects' });

  return {
    title: t('title'),
  };
}

function pickLocalized(
  project: { titleAz: string; titleEn: string | null; titleRu: string | null; descriptionAz: string | null; descriptionEn: string | null; descriptionRu: string | null },
  locale: string,
): { title: string; description: string | null } {
  if (locale === "en") {
    return {
      title: project.titleEn ?? project.titleAz,
      description: project.descriptionEn ?? project.descriptionAz,
    };
  }
  if (locale === "ru") {
    return {
      title: project.titleRu ?? project.titleAz,
      description: project.descriptionRu ?? project.descriptionAz,
    };
  }
  return { title: project.titleAz, description: project.descriptionAz };
}

function statusLabel(status: string, locale: string): string {
  const inProgress = status === "in-progress";
  if (locale === "en") return inProgress ? "In progress" : "Completed";
  if (locale === "ru") return inProgress ? "В процессе" : "Завершён";
  return inProgress ? "Davam edir" : "Tamamlanıb";
}

export default async function ProjectsPage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'projects' });
  const projects = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' } });

  return (
    <div className="container-custom section-padding">
      <h1 className="text-4xl md:text-5xl font-bold mb-8">{t('title')}</h1>

      {projects.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">
          {locale === "en"
            ? "Projects will show here once added in the admin panel."
            : locale === "ru"
              ? "Проекты появятся здесь после добавления в админ-панели."
              : "Layihələr admin paneldə əlavə olunduqda burada görünəcək."}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const loc = pickLocalized(project, locale);
            return (
              <div key={project.id} className="card">
                {project.imageUrl && (
                  <div className="mb-4 aspect-video overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                    <img
                      src={project.imageUrl}
                      alt={loc.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <span className="text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {statusLabel(project.status, locale)}
                </span>
                <h3 className="text-xl font-bold mt-1 mb-3">{loc.title}</h3>
                {loc.description && (
                  <p className="text-gray-600 dark:text-gray-400 mb-4">{loc.description}</p>
                )}
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.technologies.map((tag) => (
                      <span
                        key={tag}
                        className="text-sm bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {project.link && (
                  <a
                    className="text-blue-600 hover:underline"
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('viewMore')}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
