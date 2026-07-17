'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaArrowUp, FaArrowDown } from 'react-icons/fa';

interface LocalizedText {
  az: string;
  en: string;
  ru: string;
}

interface ProcessStep {
  number: number;
  icon?: string;
  title: LocalizedText;
  description: LocalizedText;
  enabled: boolean;
  order: number;
}

interface ProcessConfig {
  heading: LocalizedText;
  subtitle: LocalizedText;
  overline: LocalizedText;
  steps: ProcessStep[];
}

const defaultProcessConfig: ProcessConfig = {
  heading: { az: "İş Prosesi", en: "Work Process", ru: "Рабочий процесс" },
  subtitle: { az: "Layihənizi necə həyata keçiririk", en: "How we deliver your project", ru: "Как мы выполняем ваш проект" },
  overline: { az: "Addım-addım", en: "Step-by-step", ru: "Шаг за шагом" },
  steps: []
};

export default function AdminProcessPage() {
  const [data, setData] = useState<ProcessConfig>(defaultProcessConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/process');
      if (res.ok) {
        const fetched = await res.json();
        setData({
          heading: fetched.heading || defaultProcessConfig.heading,
          subtitle: fetched.subtitle || defaultProcessConfig.subtitle,
          overline: fetched.overline || defaultProcessConfig.overline,
          steps: fetched.steps || []
        });
      }
    } catch (error) {
      console.error('Failed to fetch process data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        alert('İş Prosesi məlumatları uğurla yeniləndi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const updateLocalized = (
    field: keyof Omit<ProcessConfig, 'steps'>,
    lang: keyof LocalizedText,
    value: string
  ) => {
    setData(prev => ({
      ...prev,
      [field]: { ...prev[field], [lang]: value }
    }));
  };

  const addStep = () => {
    setData(prev => ({
      ...prev,
      steps: [
        ...prev.steps,
        {
          number: prev.steps.length + 1,
          title: { az: 'Yeni Addım', en: 'New Step', ru: 'Новый шаг' },
          description: { az: '', en: '', ru: '' },
          enabled: true,
          order: prev.steps.length
        }
      ]
    }));
  };

  const updateStep = (index: number, field: string, lang: string | null, value: any) => {
    setData(prev => {
      const newSteps = [...prev.steps];
      if (lang) {
        (newSteps[index] as any)[field][lang] = value;
      } else {
        (newSteps[index] as any)[field] = value;
      }
      return { ...prev, steps: newSteps };
    });
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    setData(prev => {
      const newSteps = [...prev.steps];
      const item = newSteps[index];
      if (direction === 'up' && index > 0) {
        newSteps[index] = newSteps[index - 1];
        newSteps[index - 1] = item;
      } else if (direction === 'down' && index < newSteps.length - 1) {
        newSteps[index] = newSteps[index + 1];
        newSteps[index + 1] = item;
      }
      return { ...prev, steps: newSteps.map((s, i) => ({ ...s, order: i, number: i + 1 })) };
    });
  };

  const removeStep = (index: number) => {
    setData(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i, number: i + 1 }))
    }));
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64 text-lg">Yüklənir...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Xidmət Prosesi</h1>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <FaSave /> {saving ? 'Saxlanılır...' : 'Yadda Saxla'}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 space-y-4">
          <h2 className="text-xl font-bold border-b pb-2 mb-4">Ümumi Məlumatlar</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['az', 'en', 'ru'].map(lang => (
              <div key={`overline-${lang}`}>
                <label className="block text-sm font-medium mb-1">Üst Başlıq (Overline) {lang.toUpperCase()}</label>
                <input
                  type="text"
                  value={data.overline[lang as keyof LocalizedText] || ''}
                  onChange={e => updateLocalized('overline', lang as keyof LocalizedText, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['az', 'en', 'ru'].map(lang => (
              <div key={`heading-${lang}`}>
                <label className="block text-sm font-medium mb-1">Başlıq {lang.toUpperCase()}</label>
                <input
                  type="text"
                  value={data.heading[lang as keyof LocalizedText] || ''}
                  onChange={e => updateLocalized('heading', lang as keyof LocalizedText, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['az', 'en', 'ru'].map(lang => (
              <div key={`subtitle-${lang}`}>
                <label className="block text-sm font-medium mb-1">Alt Başlıq (Subtitle) {lang.toUpperCase()}</label>
                <input
                  type="text"
                  value={data.subtitle[lang as keyof LocalizedText] || ''}
                  onChange={e => updateLocalized('subtitle', lang as keyof LocalizedText, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <h2 className="text-xl font-bold">Addımlar</h2>
            <button onClick={addStep} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <FaPlus /> Addım Əlavə Et
            </button>
          </div>

          <div className="space-y-6">
            {data.steps.map((step, idx) => (
              <div key={idx} className="border rounded-xl p-4 relative dark:border-gray-700">
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={() => moveStep(idx, 'up')} disabled={idx === 0} className="p-2 text-gray-500 hover:text-blue-600 disabled:opacity-30"><FaArrowUp /></button>
                  <button onClick={() => moveStep(idx, 'down')} disabled={idx === data.steps.length - 1} className="p-2 text-gray-500 hover:text-blue-600 disabled:opacity-30"><FaArrowDown /></button>
                  <button onClick={() => removeStep(idx)} className="p-2 text-red-500 hover:text-red-700"><FaTrash /></button>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <span className="bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-full dark:bg-blue-900 dark:text-blue-200">
                    Addım {step.number}
                  </span>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={step.enabled} onChange={e => updateStep(idx, 'enabled', null, e.target.checked)} className="rounded" />
                    Aktivdir
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {['az', 'en', 'ru'].map(lang => (
                    <div key={`title-${idx}-${lang}`}>
                      <label className="block text-sm font-medium mb-1">Addım Adı {lang.toUpperCase()}</label>
                      <input
                        type="text"
                        value={step.title[lang as keyof LocalizedText] || ''}
                        onChange={e => updateStep(idx, 'title', lang, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['az', 'en', 'ru'].map(lang => (
                    <div key={`desc-${idx}-${lang}`}>
                      <label className="block text-sm font-medium mb-1">Təsvir {lang.toUpperCase()}</label>
                      <textarea
                        value={step.description[lang as keyof LocalizedText] || ''}
                        onChange={e => updateStep(idx, 'description', lang, e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {data.steps.length === 0 && (
              <p className="text-gray-500 text-center py-4">Heç bir addım yoxdur.</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
