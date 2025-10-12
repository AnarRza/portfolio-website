'use client';

import { useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaPlus, FaEdit, FaTrash, FaEye, FaExternalLinkAlt } from 'react-icons/fa';

export default function AdminProjectsPage() {
  const [projects] = useState([
    {
      id: 1,
      title: 'E-commerce Platform',
      description: 'Full-stack e-ticarət platforması',
      technologies: ['Next.js', 'Node.js', 'PostgreSQL'],
      status: 'completed',
      link: 'https://example.com'
    },
    {
      id: 2,
      title: 'Portfolio Website',
      description: 'SEO yönümlü portfolio',
      technologies: ['React', 'TailwindCSS'],
      status: 'in-progress',
      link: '',
    },
    {
      id: 3,
      title: 'Task Management App',
      description: 'Real-time task idarəetmə',
      technologies: ['Next.js', 'MongoDB'],
      status: 'completed',
      link: 'https://example.com'
    },
  ]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Projects
          </h1>
          <button className="btn-primary flex items-center gap-2">
            <FaPlus /> Yeni Layihə
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                  {project.title}
                </h3>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    project.status === 'completed'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                  }`}
                >
                  {project.status}
                </span>
              </div>

              <p className="text-gray-600 dark:text-gray-100 mb-4">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                {project.link && (
                  <button className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
                    <FaExternalLinkAlt /> View
                  </button>
                )}
                <button className="flex items-center gap-1 text-green-600 hover:text-green-800 text-sm">
                  <FaEdit /> Edit
                </button>
                <button className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm">
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

