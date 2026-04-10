'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaEdit, FaPalette, FaFont, FaImage, FaProjectDiagram, FaArrowUp, FaArrowDown, FaExternalLinkAlt, FaUser, FaCalendarAlt, FaTag, FaEye } from 'react-icons/fa';
import ColorPicker from '@/components/admin/ColorPicker';
import PreviewModal from '@/components/admin/PreviewModal';
import { motion } from 'framer-motion';

interface LocalizedText {
  az: string;
  en: string;
  ru: string;
}

interface FontConfig {
  family: string;
  size: number;
  weight: string;
  color: string;
}

interface Project {
  id: number;
  title: LocalizedText;
  category: LocalizedText;
  client: LocalizedText;
  timeline: LocalizedText;
  description: LocalizedText;
  imageUrl: string;
  projectUrl?: string;
  enabled: boolean;
  order: number;
}

interface SelectedWorksConfig {
  title: LocalizedText;
  subtitle: LocalizedText;
  projects: Project[];
  appearance: {
    titleFont: FontConfig;
    subtitleFont: FontConfig;
    cardTitleFont: FontConfig;
    cardTextFont: FontConfig;
    cardBackground: string;
    cardBorderRadius: number;
    cardPadding: number;
    cardShadow: string;
    categoryTagColor: string;
    categoryTagTextColor: string;
    linkButtonColor: string;
    linkButtonHoverColor: string;
    spacing: number;
  };
}

const defaultSelectedWorksConfig: SelectedWorksConfig = {
  title: { az: "Seçilmiş İşlər", en: "Selected Works", ru: "Избранные Работы" },
  subtitle: { az: "Bu, işlədiyim bəzi son layihələrin siyahısıdır.", en: "This is a list of some of the recent projects I worked on.", ru: "Это список некоторых недавних проектов, над которыми я работал." },
  projects: [
    {
      id: 1,
      title: { az: "Yeni Layihə", en: "New Project", ru: "Новый Проект" },
      category: { az: "Kategoriya", en: "Category", ru: "Категория" },
      client: { az: "Müştəri", en: "Client", ru: "Клиент" },
      timeline: { az: "Tarix", en: "Date", ru: "Дата" },
      description: { az: "Layihə təsviri", en: "Project description", ru: "Описание проекта" },
      imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
      projectUrl: "",
      enabled: true,
      order: 1
    }
  ],
  appearance: {
    titleFont: { family: "Inter", size: 48, weight: "bold", color: "#111827" },
    subtitleFont: { family: "Inter", size: 18, weight: "normal", color: "#6B7280" },
    cardTitleFont: { family: "Inter", size: 20, weight: "bold", color: "#111827" },
    cardTextFont: { family: "Inter", size: 14, weight: "normal", color: "#374151" },
    cardBackground: "#FFFFFF",
    cardBorderRadius: 16,
    cardPadding: 24,
    cardShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
    categoryTagColor: "#FFFFFF",
    categoryTagTextColor: "#374151",
    linkButtonColor: "#10B981",
    linkButtonHoverColor: "#059669",
    spacing: 32
  }
};

const fontWeights = ['normal', 'medium', 'semibold', 'bold'];
const fontFamilies = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat'];

export default function AdminSelectedWorksPage() {
  const [selectedWorksData, setSelectedWorksData] = useState<SelectedWorksConfig>(defaultSelectedWorksConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchSelectedWorksData();
  }, []);

  const fetchSelectedWorksData = async () => {
    try {
      const res = await fetch('/api/admin/selected-works');
      if (res.ok) {
        const data = await res.json();
        setSelectedWorksData(data);
      }
    } catch (error) {
      console.error('Failed to fetch selected works config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/selected-works', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedWorksData),
      });

      if (res.ok) {
        alert('Selected Works parametrləri uğurla yeniləndi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const updateLocalizedText = (
    section: keyof SelectedWorksConfig,
    field: string,
    lang: keyof LocalizedText,
    value: string,
    index?: number
  ) => {
    setSelectedWorksData(prevConfig => {
      const newConfig = { ...prevConfig };
      if (index !== undefined && section === 'projects') {
        const items = [...newConfig.projects];
        if (items[index]) {
          (items[index] as any)[field][lang] = value;
        }
        newConfig.projects = items;
      } else {
        (newConfig[section] as any)[field][lang] = value;
      }
      return newConfig;
    });
  };

  const updateNestedData = (
    section: keyof SelectedWorksConfig,
    field: string,
    value: any,
    index?: number,
    subField?: string
  ) => {
    setSelectedWorksData(prevConfig => {
      const newConfig = { ...prevConfig };
      if (index !== undefined && section === 'projects') {
        const items = [...newConfig.projects];
        if (items[index]) {
          if (subField) {
            (items[index] as any)[field][subField] = value;
          } else {
            (items[index] as any)[field] = value;
          }
        }
        newConfig.projects = items;
      } else if (subField) {
        (newConfig[section] as any)[field][subField] = value;
      } else {
        (newConfig[section] as any)[field] = value;
      }
      return newConfig;
    });
  };

  const updateFontConfig = (
    fontSection: 'titleFont' | 'subtitleFont' | 'cardTitleFont' | 'cardTextFont',
    field: keyof FontConfig,
    value: any
  ) => {
    setSelectedWorksData(prevConfig => ({
      ...prevConfig,
      appearance: {
        ...prevConfig.appearance,
        [fontSection]: {
          ...prevConfig.appearance[fontSection],
          [field]: value,
        },
      },
    }));
  };

  const addProject = () => {
    setSelectedWorksData(prevConfig => ({
      ...prevConfig,
      projects: [
        ...prevConfig.projects,
        {
          id: Date.now(),
          title: { az: '', en: '', ru: '' },
          category: { az: '', en: '', ru: '' },
          client: { az: '', en: '', ru: '' },
          timeline: { az: '', en: '', ru: '' },
          description: { az: '', en: '', ru: '' },
          imageUrl: 'https://example.com',
          projectUrl: '',
          order: prevConfig.projects.length + 1,
          enabled: true,
        },
      ],
    }));
  };

  const removeProject = (id: number) => {
    setSelectedWorksData(prevConfig => ({
      ...prevConfig,
      projects: prevConfig.projects.filter(project => project.id !== id),
    }));
  };

  const moveProject = (index: number, direction: 'up' | 'down') => {
    setSelectedWorksData(prevConfig => {
      const newConfig = { ...prevConfig };
      const items = [...newConfig.projects];
      const item = items[index];

      if (direction === 'up' && index > 0) {
        items[index] = items[index - 1];
        items[index - 1] = item;
      } else if (direction === 'down' && index < items.length - 1) {
        items[index] = items[index + 1];
        items[index + 1] = item;
      }

      const updatedItems = items.map((item, idx) => ({ ...item, order: idx + 1 }));
      newConfig.projects = updatedItems;
      return newConfig;
    });
  };

  const renderLocalizedInput = (
    section: keyof SelectedWorksConfig,
    field: string,
    value: LocalizedText,
    label: string,
    index?: number
  ) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
      {['az', 'en', 'ru'].map(lang => (
        <input
          key={lang}
          type="text"
          placeholder={`${label} (${lang.toUpperCase()})`}
          value={value[lang as keyof LocalizedText] || ''}
          onChange={(e) => updateLocalizedText(section, field, lang as keyof LocalizedText, e.target.value, index)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
        />
      ))}
    </div>
  );

  const renderFontConfig = (fontSection: 'titleFont' | 'subtitleFont' | 'cardTitleFont' | 'cardTextFont', label: string) => (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold mb-4">{label}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Font Ailəsi</label>
          <select
            value={selectedWorksData.appearance[fontSection].family}
            onChange={(e) => updateFontConfig(fontSection, 'family', e.target.value)}
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            {fontFamilies.map(font => (
              <option key={font} value={font}>{font}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Ölçü (px)</label>
          <input
            type="number"
            value={selectedWorksData.appearance[fontSection].size}
            onChange={(e) => updateFontConfig(fontSection, 'size', parseInt(e.target.value))}
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Çəki</label>
          <select
            value={selectedWorksData.appearance[fontSection].weight}
            onChange={(e) => updateFontConfig(fontSection, 'weight', e.target.value)}
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          >
            {fontWeights.map(weight => (
              <option key={weight} value={weight}>{weight}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Rəng</label>
          <ColorPicker
            color={selectedWorksData.appearance[fontSection].color}
            onChangeComplete={(color) => updateFontConfig(fontSection, 'color', color.hex)}
          />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Yüklənir...</div>
        </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: 'general', label: 'Ümumi', icon: FaEdit },
    { id: 'projects', label: 'Layihələr', icon: FaProjectDiagram },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Selected Works Settings
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPreview(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <FaEye /> Önizləmə
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FaSave /> {saving ? 'Yadda saxlanılır...' : 'Bütün Dəyişiklikləri Yadda Saxla'}
            </button>
          </div>
        </div>

        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700 mb-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-4 text-sm font-medium flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400'
              }`}
            >
              <tab.icon /> {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

          {activeTab === 'general' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold mb-4">Ümumi Parametrlər</h2>
              <div>
                <label className="block text-sm font-medium mb-2">Başlıq</label>
                {renderLocalizedInput('title', 'title', selectedWorksData.title, 'Başlıq')}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Alt Başlıq</label>
                {renderLocalizedInput('subtitle', 'subtitle', selectedWorksData.subtitle, 'Alt Başlıq')}
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Layihələr</h2>
                <button
                  onClick={addProject}
                  className="btn-primary flex items-center gap-2"
                >
                  <FaPlus /> Yeni Layihə Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {selectedWorksData.projects
                  .sort((a, b) => a.order - b.order)
                  .map((project, index) => (
                    <div key={project.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 relative">
                      <div className="absolute top-2 right-2 flex space-x-2">
                        <button
                          onClick={() => moveProject(index, 'up')}
                          disabled={index === 0}
                          className="text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          title="Yuxarı Çək"
                        >
                          <FaArrowUp />
                        </button>
                        <button
                          onClick={() => moveProject(index, 'down')}
                          disabled={index === selectedWorksData.projects.length - 1}
                          className="text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          title="Aşağı Çək"
                        >
                          <FaArrowDown />
                        </button>
                        <button
                          onClick={() => removeProject(project.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Sil"
                        >
                          <FaTrash />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Başlıq</label>
                          {renderLocalizedInput('projects', 'title', project.title, 'Başlıq', index)}
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Kategoriya</label>
                          {renderLocalizedInput('projects', 'category', project.category, 'Kategoriya', index)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Müştəri</label>
                          {renderLocalizedInput('projects', 'client', project.client, 'Müştəri', index)}
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Tarix</label>
                          {renderLocalizedInput('projects', 'timeline', project.timeline, 'Tarix', index)}
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Təsvir</label>
                        {renderLocalizedInput('projects', 'description', project.description, 'Təsvir', index)}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Şəkil URL</label>
                          <input
                            type="url"
                            value={project.imageUrl}
                            onChange={(e) => updateNestedData('projects', 'imageUrl', e.target.value, index)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                            placeholder="https://example.com"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Layihə URL (İstəyə bağlı)</label>
                          <input
                            type="url"
                            value={project.projectUrl || ''}
                            onChange={(e) => updateNestedData('projects', 'projectUrl', e.target.value, index)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                            placeholder="https://example.com"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={project.enabled}
                          onChange={(e) => updateNestedData('projects', 'enabled', e.target.checked, index)}
                          className="rounded"
                        />
                        <label>Aktivdir</label>
                      </div>

                      {project.imageUrl && (
                        <div className="mt-4">
                          <label className="block text-sm font-medium mb-2">Önizləmə</label>
                          <img src={project.imageUrl} alt={project.title.en} className="h-32 w-full object-cover rounded-lg" loading="lazy" />
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">Görünüş Parametrləri</h2>

              {renderFontConfig('titleFont', 'Baş Başlıq Şrifti')}
              {renderFontConfig('subtitleFont', 'Alt Başlıq Şrifti')}
              {renderFontConfig('cardTitleFont', 'Kart Başlığı Şrifti')}
              {renderFontConfig('cardTextFont', 'Kart Mətn Şrifti')}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Fon Rəngi</label>
                  <ColorPicker
                    color={selectedWorksData.appearance.cardBackground}
                    onChangeComplete={(color) => updateNestedData('appearance', 'cardBackground', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Künc Radius (px)</label>
                  <input
                    type="number"
                    value={selectedWorksData.appearance.cardBorderRadius}
                    onChange={(e) => updateNestedData('appearance', 'cardBorderRadius', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Padding (px)</label>
                  <input
                    type="number"
                    value={selectedWorksData.appearance.cardPadding}
                    onChange={(e) => updateNestedData('appearance', 'cardPadding', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Kölgəsi</label>
                  <input
                    type="text"
                    value={selectedWorksData.appearance.cardShadow}
                    onChange={(e) => updateNestedData('appearance', 'cardShadow', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="0 10px 25px rgba(0, 0, 0, 0.1)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kategoriya Tag Rəngi</label>
                  <ColorPicker
                    color={selectedWorksData.appearance.categoryTagColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'categoryTagColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kategoriya Tag Mətn Rəngi</label>
                  <ColorPicker
                    color={selectedWorksData.appearance.categoryTagTextColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'categoryTagTextColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Link Düyməsi Rəngi</label>
                  <ColorPicker
                    color={selectedWorksData.appearance.linkButtonColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'linkButtonColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Link Düyməsi Hover Rəngi</label>
                  <ColorPicker
                    color={selectedWorksData.appearance.linkButtonHoverColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'linkButtonHoverColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Boşluq (px)</label>
                  <input
                    type="number"
                    value={selectedWorksData.appearance.spacing}
                    onChange={(e) => updateNestedData('appearance', 'spacing', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <PreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          title="Selected Works Bölməsi"
          componentName="selectedWorks"
          previewData={selectedWorksData}
        />
      </div>
    </AdminLayout>
  );
}
