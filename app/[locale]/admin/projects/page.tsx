'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaPlus, FaEdit, FaTrash, FaExternalLinkAlt, FaTimes, FaSave } from 'react-icons/fa';

interface Project {
  id: string;
  titleAz: string;
  titleEn: string | null;
  titleRu: string | null;
  descriptionAz: string | null;
  descriptionEn: string | null;
  descriptionRu: string | null;
  technologies: string[];
  status: string;
  link: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [currentProject, setCurrentProject] = useState<Partial<Project>>({
    titleAz: '',
    titleEn: '',
    titleRu: '',
    descriptionAz: '',
    descriptionEn: '',
    descriptionRu: '',
    technologies: [],
    status: 'completed',
    link: '',
    imageUrl: '',
  });
  
  const [techInput, setTechInput] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/admin/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (error) {
      console.error('Failed to fetch projects', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (project?: Project) => {
    if (project) {
      setCurrentProject(project);
    } else {
      setCurrentProject({
        titleAz: '',
        titleEn: '',
        titleRu: '',
        descriptionAz: '',
        descriptionEn: '',
        descriptionRu: '',
        technologies: [],
        status: 'completed',
        link: '',
        imageUrl: '',
      });
    }
    setTechInput('');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const isEdit = !!currentProject.id;
      const url = isEdit ? `/api/admin/projects/${currentProject.id}` : '/api/admin/projects';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProject),
      });

      if (res.ok) {
        await fetchProjects();
        handleCloseModal();
      } else {
        alert('Xəta baş verdi');
      }
    } catch (error) {
      alert('Xəta baş verdi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmək istədiyinizə əminsiniz?')) return;
    try {
      const res = await fetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProjects(projects.filter(p => p.id !== id));
      } else {
        alert('Xəta baş verdi');
      }
    } catch (error) {
      alert('Xəta baş verdi');
    }
  };

  const handleAddTech = () => {
    if (!techInput.trim()) return;
    setCurrentProject({
      ...currentProject,
      technologies: [...(currentProject.technologies || []), techInput.trim()]
    });
    setTechInput('');
  };

  const handleRemoveTech = (index: number) => {
    const newTech = [...(currentProject.technologies || [])];
    newTech.splice(index, 1);
    setCurrentProject({ ...currentProject, technologies: newTech });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64 text-lg">Yüklənir...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Projects
          </h1>
          <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700">
            <FaPlus /> Yeni Layihə
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                  {project.titleAz}
                </h3>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    project.status === 'completed'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                  }`}
                >
                  {project.status === 'completed' ? 'Tamamlanıb' : 'Davam edir'}
                </span>
              </div>

              <p className="text-gray-600 dark:text-gray-100 mb-4 flex-grow">
                {project.descriptionAz || 'Təsvir yoxdur'}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {project.technologies?.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                {project.link && (
                  <a href={project.link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm">
                    <FaExternalLinkAlt /> Bax
                  </a>
                )}
                <button onClick={() => handleOpenModal(project)} className="flex items-center gap-1 text-green-600 hover:text-green-800 text-sm">
                  <FaEdit /> Düzəliş et
                </button>
                <button onClick={() => handleDelete(project.id)} className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm">
                  <FaTrash /> Sil
                </button>
              </div>
            </div>
          ))}
          {projects.length === 0 && (
             <div className="col-span-full py-10 text-center text-gray-500">
               Heç bir layihə tapılmadı. Yeni layihə əlavə edin.
             </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{currentProject.id ? 'Layihəni Yenilə' : 'Yeni Layihə'}</h2>
              <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-800 dark:hover:text-white">
                <FaTimes />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Başlıq (AZ)</label>
                <input
                  type="text"
                  value={currentProject.titleAz || ''}
                  onChange={(e) => setCurrentProject({...currentProject, titleAz: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Təsvir (AZ)</label>
                <textarea
                  value={currentProject.descriptionAz || ''}
                  onChange={(e) => setCurrentProject({...currentProject, descriptionAz: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent h-24"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    value={currentProject.status || 'completed'}
                    onChange={(e) => setCurrentProject({...currentProject, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent"
                  >
                    <option value="completed">Tamamlanıb (Completed)</option>
                    <option value="in-progress">Davam edir (In Progress)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Link URL</label>
                  <input
                    type="url"
                    value={currentProject.link || ''}
                    onChange={(e) => setCurrentProject({...currentProject, link: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Şəkil URL</label>
                <input
                  type="url"
                  value={currentProject.imageUrl || ''}
                  onChange={(e) => setCurrentProject({...currentProject, imageUrl: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Texnologiyalar</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddTech()}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent"
                    placeholder="Next.js, React, s."
                  />
                  <button type="button" onClick={handleAddTech} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded">
                    Əlavə et
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentProject.technologies?.map((tech, idx) => (
                    <span key={idx} className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 px-2 py-1 rounded text-sm">
                      {tech}
                      <button onClick={() => handleRemoveTech(idx)} className="text-red-500 hover:text-red-700"><FaTimes size={10} /></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={handleCloseModal} className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                Ləğv et
              </button>
              <button 
                onClick={handleSave} 
                disabled={saving || !currentProject.titleAz} 
                className="px-4 py-2 bg-blue-600 text-white rounded flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
              >
                <FaSave /> {saving ? 'Saxlanılır...' : 'Yadda Saxla'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

