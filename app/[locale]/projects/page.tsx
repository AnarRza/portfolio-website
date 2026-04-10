import type { Metadata } from "next";
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'projects' });
  
  return {
    title: t('title'),
    description: t('project1.description'),
  };
}

export default async function ProjectsPage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'projects' });
  
  const projects = [
    {
      title: t('project1.title'),
      description: t('project1.description'),
      tags: ['Next.js', 'Node.js', 'PostgreSQL']
    },
    {
      title: t('project2.title'),
      description: t('project2.description'),
      tags: ['React', 'TailwindCSS', 'Framer Motion']
    },
    {
      title: t('project3.title'),
      description: t('project3.description'),
      tags: ['Next.js', 'Express.js', 'MongoDB']
    }
  ];
  
  return (
    <div className="container-custom section-padding">
      <h1 className="text-4xl md:text-5xl font-bold mb-8">{t('title')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project, index) => (
          <div key={index} className="card">
            <h3 className="text-xl font-bold mb-3">{project.title}</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{project.description}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {project.tags.map((tag) => (
                <span 
                  key={tag}
                  className="text-sm bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
            <a className="text-blue-600 hover:underline" href="#">
              {t('viewMore')}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

