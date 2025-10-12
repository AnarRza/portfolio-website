'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaSortUp, FaSortDown } from 'react-icons/fa';

interface Slide {
  id: number;
  src: string;
  alt: string;
  title: {
    az: string;
    en: string;
    ru: string;
  };
  description: {
    az: string;
    en: string;
    ru: string;
  };
  isActive: boolean;
  order: number;
}

export default function AdminSliderPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    src: '',
    alt: '',
    title: { az: '', en: '', ru: '' },
    description: { az: '', en: '', ru: '' },
    isActive: true,
    order: 1
  });

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const res = await fetch('/api/admin/slider');
      if (res.ok) {
        const data = await res.json();
        setSlides(data.sort((a: Slide, b: Slide) => a.order - b.order));
      }
    } catch (error) {
      console.error('Failed to fetch slides:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const method = editingSlide ? 'POST' : 'POST';
      const body = editingSlide 
        ? { ...formData, id: editingSlide.id }
        : formData;

      const res = await fetch('/api/admin/slider', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchSlides();
        setShowModal(false);
        setEditingSlide(null);
        setFormData({
          src: '',
          alt: '',
          title: { az: '', en: '', ru: '' },
          description: { az: '', en: '', ru: '' },
          isActive: true,
          order: 1
        });
        alert('Slide uğurla yadda saxlanıldı! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  const handleEdit = (slide: Slide) => {
    setEditingSlide(slide);
    setFormData({
      src: slide.src,
      alt: slide.alt,
      title: slide.title,
      description: slide.description,
      isActive: slide.isActive,
      order: slide.order
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu slide-i silmək istədiyinizə əminsiniz?')) return;

    try {
      const res = await fetch(`/api/admin/slider?id=${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        await fetchSlides();
        alert('Slide uğurla silindi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  const handleToggleActive = async (slide: Slide) => {
    try {
      const updatedSlide = { ...slide, isActive: !slide.isActive };
      const res = await fetch('/api/admin/slider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSlide),
      });

      if (res.ok) {
        await fetchSlides();
        alert('Slide statusu uğurla dəyişdirildi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  const handleOrderChange = async (slide: Slide, direction: 'up' | 'down') => {
    const currentIndex = slides.findIndex(s => s.id === slide.id);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (newIndex < 0 || newIndex >= slides.length) return;

    const newSlides = [...slides];
    const temp = newSlides[currentIndex];
    newSlides[currentIndex] = newSlides[newIndex];
    newSlides[newIndex] = temp;

    newSlides.forEach((s, index) => {
      s.order = index + 1;
    });

    try {
      
      for (const slideToUpdate of newSlides) {
        await fetch('/api/admin/slider', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(slideToUpdate),
        });
      }
      
      await fetchSlides();
      alert('Sıralama uğurla dəyişdirildi! ✅');
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Yüklənir...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Hero Slider İdarəetməsi
          </h1>
          <button
            onClick={() => {
              setEditingSlide(null);
              setFormData({
                src: '',
                alt: '',
                title: { az: '', en: '', ru: '' },
                description: { az: '', en: '', ru: '' },
                isActive: true,
                order: slides.length + 1
              });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <FaPlus /> Yeni Slide
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden ${
                !slide.isActive ? 'opacity-50' : ''
              }`}
            >
              <div className="relative">
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="w-full h-48 object-cover"
                  loading="lazy"
                />
                <div className="absolute top-2 right-2 flex gap-2">
                  <button
                    onClick={() => handleToggleActive(slide)}
                    className={`p-2 rounded-full ${
                      slide.isActive ? 'bg-green-500' : 'bg-gray-500'
                    } text-white`}
                    title={slide.isActive ? 'Deaktiv et' : 'Aktiv et'}
                  >
                    {slide.isActive ? <FaEye /> : <FaEyeSlash />}
                  </button>
                </div>
                <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded">
                  #{slide.order}
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">{slide.title.az}</h3>
                <p className="text-gray-600 dark:text-gray-100 text-sm mb-4 line-clamp-2">
                  {slide.description.az}
                </p>
                
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(slide)}
                      className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                      title="Redaktə et"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(slide.id)}
                      className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
                      title="Sil"
                    >
                      <FaTrash />
                    </button>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleOrderChange(slide, 'up')}
                      className="p-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                      title="Yuxarı köçür"
                    >
                      <FaSortUp />
                    </button>
                    <button
                      onClick={() => handleOrderChange(slide, 'down')}
                      className="p-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                      title="Aşağı köçür"
                    >
                      <FaSortDown />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {slides.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-700 dark:text-gray-300 text-lg">Hələ heç bir slide yoxdur.</p>
            <p className="text-gray-600 dark:text-gray-300">İlk slide-inizi əlavə etmək üçün "Yeni Slide" düyməsinə basın.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">
              {editingSlide ? 'Slide Redaktə Et' : 'Yeni Slide Əlavə Et'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Şəkil URL
                </label>
                <input
                  type="url"
                  required
                  value={formData.src}
                  onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Alt Text
                </label>
                <input
                  type="text"
                  required
                  value={formData.alt}
                  onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Şəklin təsviri"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Başlıq (Azərbaycan)
                </label>
                <input
                  type="text"
                  required
                  value={formData.title.az}
                  onChange={(e) => setFormData({
                    ...formData,
                    title: { ...formData.title, az: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Azərbaycan başlığı"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Başlıq (İngiliscə)
                </label>
                <input
                  type="text"
                  value={formData.title.en}
                  onChange={(e) => setFormData({
                    ...formData,
                    title: { ...formData.title, en: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="English title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Başlıq (Rusca)
                </label>
                <input
                  type="text"
                  value={formData.title.ru}
                  onChange={(e) => setFormData({
                    ...formData,
                    title: { ...formData.title, ru: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Русский заголовок"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Təsvir (Azərbaycan)
                </label>
                <textarea
                  rows={3}
                  value={formData.description.az}
                  onChange={(e) => setFormData({
                    ...formData,
                    description: { ...formData.description, az: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Azərbaycan təsviri"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Təsvir (İngiliscə)
                </label>
                <textarea
                  rows={3}
                  value={formData.description.en}
                  onChange={(e) => setFormData({
                    ...formData,
                    description: { ...formData.description, en: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="English description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Təsvir (Rusca)
                </label>
                <textarea
                  rows={3}
                  value={formData.description.ru}
                  onChange={(e) => setFormData({
                    ...formData,
                    description: { ...formData.description, ru: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Русское описание"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded"
                  />
                  <span>Aktiv</span>
                </label>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Sıra
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                    className="w-20 px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                >
                  {editingSlide ? 'Yadda Saxla' : 'Əlavə Et'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

