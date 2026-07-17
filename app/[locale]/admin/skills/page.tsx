'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaEdit, FaPalette, FaFont, FaImage, FaArrowUp, FaArrowDown, FaBullhorn, FaChartLine, FaEnvelope, FaCog, FaEye } from 'react-icons/fa';
import ColorPicker from '@/components/admin/ColorPicker';
import PreviewModal from '@/components/admin/PreviewModal';
import { motion } from 'framer-motion';

interface LocalizedText {
  az: string;
  en: string;
  ru: string;
}

interface Skill {
  id: number;
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
  iconType: 'text' | 'image';
  iconUrl?: string;
  iconColor: string;
  cardColor: string;
  enabled: boolean;
  order: number;
}

interface Brand {
  id: number;
  name: string;
  logoUrl: string;
  enabled: boolean;
  order: number;
}

interface FontConfig {
  family: string;
  size: number;
  weight: string;
  color: string;
}

interface SkillsConfig {
  title: LocalizedText;
  skills: Skill[];
  trustedBrands: {
    title: LocalizedText;
    brands: Brand[];
  };
  appearance: {
    titleFont: FontConfig;
    cardFont: FontConfig;
    descriptionFont: FontConfig;
    cardBackground: string;
    cardBorderRadius: number;
    cardPadding: number;
    iconSize: number;
    iconBorderRadius: number;
    spacing: number;
  };
}

const defaultSkillsConfig: SkillsConfig = {
  title: {
    az: "Bacarıqlarım və Ekspertizam",
    en: "My Skills and Expertise",
    ru: "Мои Навыки и Экспертиза"
  },
  skills: [],
  trustedBrands: {
    title: {
      az: "Brendlər tərəfindən etibar edilir:",
      en: "Trusted by brands:",
      ru: "Доверяют бренды:"
    },
    brands: []
  },
  appearance: {
    titleFont: {
      family: "Inter",
      size: 48,
      weight: "bold",
      color: "#111827"
    },
    cardFont: {
      family: "Inter",
      size: 20,
      weight: "bold",
      color: "#111827"
    },
    descriptionFont: {
      family: "Inter",
      size: 16,
      weight: "normal",
      color: "#111827"
    },
    cardBackground: "#F9FAFB",
    cardBorderRadius: 12,
    cardPadding: 24,
    iconSize: 48,
    iconBorderRadius: 12,
    spacing: 32
  }
};

export default function AdminSkillsPage() {
  const [skillsData, setSkillsData] = useState<SkillsConfig>(defaultSkillsConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchSkillsData();
  }, []);

  const fetchSkillsData = async () => {
    try {
      const res = await fetch('/api/admin/skills');
      if (res.ok) {
        const data = await res.json();
        setSkillsData({
          title: data?.title || defaultSkillsConfig.title,
          skills: Array.isArray(data?.skills) ? data.skills : [],
          trustedBrands: data?.trustedBrands?.title ? data.trustedBrands : defaultSkillsConfig.trustedBrands,
          appearance: data?.appearance?.titleFont ? data.appearance : defaultSkillsConfig.appearance,
        });
      }
    } catch (error) {
      console.error('Failed to fetch skills config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(skillsData),
      });

      if (res.ok) {
        alert('Skills ayarları uğurla yeniləndi! ✅');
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
    path: (string | number)[],
    lang: 'az' | 'en' | 'ru',
    value: string
  ) => {
    setSkillsData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      let current: any = newData;
      
      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }
      
      current[path[path.length - 1]][lang] = value;
      return newData;
    });
  };

  const updateValue = (path: (string | number)[], value: any) => {
    setSkillsData(prev => {
      const newData = JSON.parse(JSON.stringify(prev));
      let current: any = newData;
      
      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }
      
      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  const addSkill = () => {
    const newSkill: Skill = {
      id: Date.now(),
      title: { az: '', en: '', ru: '' },
      description: { az: '', en: '', ru: '' },
      icon: '⭐',
      iconType: 'text',
      iconUrl: '',
      iconColor: '#10B981',
      cardColor: '#F9FAFB',
      enabled: true,
      order: skillsData.skills.length + 1
    };
    
    setSkillsData(prev => ({
      ...prev,
      skills: [...prev.skills, newSkill]
    }));
  };

  const removeSkill = (id: number) => {
    if (confirm('Bu bacarığı silmək istədiyinizə əminsiniz?')) {
      setSkillsData(prev => ({
        ...prev,
        skills: prev.skills.filter(s => s.id !== id)
      }));
    }
  };

  const moveSkill = (index: number, direction: 'up' | 'down') => {
    setSkillsData(prev => {
      const newSkills = [...prev.skills];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      
      if (targetIndex < 0 || targetIndex >= newSkills.length) return prev;
      
      [newSkills[index], newSkills[targetIndex]] = [newSkills[targetIndex], newSkills[index]];

      newSkills.forEach((skill, idx) => {
        skill.order = idx + 1;
      });
      
      return { ...prev, skills: newSkills };
    });
  };

  const addBrand = () => {
    const newBrand: Brand = {
      id: Date.now(),
      name: 'New Brand',
      logoUrl: 'https://example.com',
      enabled: true,
      order: skillsData.trustedBrands.brands.length + 1
    };
    
    setSkillsData(prev => ({
      ...prev,
      trustedBrands: {
        ...prev.trustedBrands,
        brands: [...prev.trustedBrands.brands, newBrand]
      }
    }));
  };

  const removeBrand = (id: number) => {
    if (confirm('Bu brendi silmək istədiyinizə əminsiniz?')) {
      setSkillsData(prev => ({
        ...prev,
        trustedBrands: {
          ...prev.trustedBrands,
          brands: prev.trustedBrands.brands.filter(b => b.id !== id)
        }
      }));
    }
  };

  const moveBrand = (index: number, direction: 'up' | 'down') => {
    setSkillsData(prev => {
      const newBrands = [...prev.trustedBrands.brands];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      
      if (targetIndex < 0 || targetIndex >= newBrands.length) return prev;
      
      [newBrands[index], newBrands[targetIndex]] = [newBrands[targetIndex], newBrands[index]];

      newBrands.forEach((brand, idx) => {
        brand.order = idx + 1;
      });
      
      return {
        ...prev,
        trustedBrands: {
          ...prev.trustedBrands,
          brands: newBrands
        }
      };
    });
  };

  const renderLocalizedInput = (label: string, path: (string | number)[], currentValue: LocalizedText) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50">
        {label}
      </label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(['az', 'en', 'ru'] as const).map(lang => (
          <div key={lang}>
            <label className="text-xs text-gray-700 dark:text-gray-300 dark:text-gray-100 uppercase mb-1 block">
              {lang}
            </label>
            <input
              type="text"
              value={currentValue[lang]}
              onChange={(e) => updateLocalizedText(path, lang, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`${label} (${lang.toUpperCase()})`}
            />
          </div>
        ))}
      </div>
    </div>
  );

  const renderLocalizedTextarea = (label: string, path: (string | number)[], currentValue: LocalizedText) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50">
        {label}
      </label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(['az', 'en', 'ru'] as const).map(lang => (
          <div key={lang}>
            <label className="text-xs text-gray-700 dark:text-gray-300 dark:text-gray-100 uppercase mb-1 block">
              {lang}
            </label>
            <textarea
              value={currentValue[lang]}
              onChange={(e) => updateLocalizedText(path, lang, e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`${label} (${lang.toUpperCase()})`}
            />
          </div>
        ))}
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
    { id: 'skills', label: 'Bacarıqlar', icon: FaCog },
    { id: 'brands', label: 'Brendlər', icon: FaImage },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">

        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Skills İdarəetməsi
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
              <FaSave />
              {saving ? 'Saxlanılır...' : 'Yadda Saxla'}
            </button>
          </div>
        </div>

        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 dark:text-gray-100 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <tab.icon />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">

          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Ümumi Ayarlar
              </h2>
              
              {renderLocalizedInput('Baş Başlıq', ['title'], skillsData.title)}
              
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4">Brendlər Başlığı</h3>
                {renderLocalizedInput(
                  'Trusted By Brands Başlığı',
                  ['trustedBrands', 'title'],
                  skillsData.trustedBrands.title
                )}
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Bacarıqlar
                </h2>
                <button
                  onClick={addSkill}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FaPlus />
                  Yeni Bacarıq Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {skillsData.skills.sort((a, b) => a.order - b.order).map((skill, index) => (
                  <div
                    key={skill.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 space-y-4"
                  >

                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold">
                        Bacarıq #{skill.order}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveSkill(index, 'up')}
                          disabled={index === 0}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded disabled:opacity-30"
                        >
                          <FaArrowUp />
                        </button>
                        <button
                          onClick={() => moveSkill(index, 'down')}
                          disabled={index === skillsData.skills.length - 1}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded disabled:opacity-30"
                        >
                          <FaArrowDown />
                        </button>
                        <label className="flex items-center gap-2 ml-4">
                          <input
                            type="checkbox"
                            checked={skill.enabled}
                            onChange={(e) => updateValue(['skills', index, 'enabled'], e.target.checked)}
                            className="rounded"
                          />
                          <span className="text-sm">Aktiv</span>
                        </label>
                        <button
                          onClick={() => removeSkill(skill.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded ml-2"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>

                    {renderLocalizedInput(
                      'Başlıq',
                      ['skills', index, 'title'],
                      skill.title
                    )}

                    {renderLocalizedTextarea(
                      'Təsvir',
                      ['skills', index, 'description'],
                      skill.description
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          İkon Tipi
                        </label>
                        <select
                          value={skill.iconType}
                          onChange={(e) => updateValue(['skills', index, 'iconType'], e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                        >
                          <option value="text">Emoji/Text</option>
                          <option value="image">Şəkil URL</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          {skill.iconType === 'text' ? 'Emoji/Text' : 'Şəkil URL'}
                        </label>
                        <input
                          type="text"
                          value={skill.iconType === 'text' ? skill.icon : skill.iconUrl || ''}
                          onChange={(e) => updateValue(
                            ['skills', index, skill.iconType === 'text' ? 'icon' : 'iconUrl'],
                            e.target.value
                          )}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                          placeholder={skill.iconType === 'text' ? '📢' : 'https://example.com'}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          İkon Rəngi
                        </label>
                        <ColorPicker
                          color={skill.iconColor}
                          onChangeComplete={(color) => updateValue(['skills', index, 'iconColor'], color.hex)}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Kart Fon Rəngi
                        </label>
                        <ColorPicker
                          color={skill.cardColor}
                          onChangeComplete={(color) => updateValue(['skills', index, 'cardColor'], color.hex)}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {skillsData.skills.length === 0 && (
                  <div className="text-center py-12 text-gray-700 dark:text-gray-300">
                    Heç bir bacarıq yoxdur. Yuxarıdakı düyməni basaraq əlavə edin.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'brands' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  Brendlər
                </h2>
                <button
                  onClick={addBrand}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FaPlus />
                  Yeni Brend Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {skillsData.trustedBrands.brands.sort((a, b) => a.order - b.order).map((brand, index) => (
                  <div
                    key={brand.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold">
                        Brend #{brand.order}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveBrand(index, 'up')}
                          disabled={index === 0}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded disabled:opacity-30"
                        >
                          <FaArrowUp />
                        </button>
                        <button
                          onClick={() => moveBrand(index, 'down')}
                          disabled={index === skillsData.trustedBrands.brands.length - 1}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded disabled:opacity-30"
                        >
                          <FaArrowDown />
                        </button>
                        <label className="flex items-center gap-2 ml-4">
                          <input
                            type="checkbox"
                            checked={brand.enabled}
                            onChange={(e) => updateValue(['trustedBrands', 'brands', index, 'enabled'], e.target.checked)}
                            className="rounded"
                          />
                          <span className="text-sm">Aktiv</span>
                        </label>
                        <button
                          onClick={() => removeBrand(brand.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded ml-2"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Brend Adı
                        </label>
                        <input
                          type="text"
                          value={brand.name}
                          onChange={(e) => updateValue(['trustedBrands', 'brands', index, 'name'], e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                          placeholder="Brand Name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Logo URL
                        </label>
                        <input
                          type="url"
                          value={brand.logoUrl}
                          onChange={(e) => updateValue(['trustedBrands', 'brands', index, 'logoUrl'], e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>

                    {brand.logoUrl && (
                      <div className="mt-4">
                        <label className="block text-sm font-medium mb-2">
                          Önizləmə
                        </label>
                        <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-lg">
                          <img
                            src={brand.logoUrl}
                            alt={brand.name}
                            className="h-12 object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {skillsData.trustedBrands.brands.length === 0 && (
                  <div className="text-center py-12 text-gray-700 dark:text-gray-300">
                    Heç bir brend yoxdur. Yuxarıdakı düyməni basaraq əlavə edin.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Görünüş Ayarları
              </h2>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Baş Başlıq Şrifti</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Font Ailə</label>
                    <input
                      type="text"
                      value={skillsData.appearance.titleFont.family}
                      onChange={(e) => updateValue(['appearance', 'titleFont', 'family'], e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ölçü (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.titleFont.size}
                      onChange={(e) => updateValue(['appearance', 'titleFont', 'size'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Çəki</label>
                    <select
                      value={skillsData.appearance.titleFont.weight}
                      onChange={(e) => updateValue(['appearance', 'titleFont', 'weight'], e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    >
                      <option value="normal">Normal</option>
                      <option value="medium">Medium</option>
                      <option value="semibold">Semibold</option>
                      <option value="bold">Bold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Rəng</label>
                    <ColorPicker
                      color={skillsData.appearance.titleFont.color}
                      onChangeComplete={(color) => updateValue(['appearance', 'titleFont', 'color'], color.hex)}
                    />
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Kart Başlığı Şrifti</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Font Ailə</label>
                    <input
                      type="text"
                      value={skillsData.appearance.cardFont.family}
                      onChange={(e) => updateValue(['appearance', 'cardFont', 'family'], e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ölçü (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.cardFont.size}
                      onChange={(e) => updateValue(['appearance', 'cardFont', 'size'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Çəki</label>
                    <select
                      value={skillsData.appearance.cardFont.weight}
                      onChange={(e) => updateValue(['appearance', 'cardFont', 'weight'], e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    >
                      <option value="normal">Normal</option>
                      <option value="medium">Medium</option>
                      <option value="semibold">Semibold</option>
                      <option value="bold">Bold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Rəng</label>
                    <ColorPicker
                      color={skillsData.appearance.cardFont.color}
                      onChangeComplete={(color) => updateValue(['appearance', 'cardFont', 'color'], color.hex)}
                    />
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Təsvir Şrifti</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Font Ailə</label>
                    <input
                      type="text"
                      value={skillsData.appearance.descriptionFont.family}
                      onChange={(e) => updateValue(['appearance', 'descriptionFont', 'family'], e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ölçü (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.descriptionFont.size}
                      onChange={(e) => updateValue(['appearance', 'descriptionFont', 'size'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Çəki</label>
                    <select
                      value={skillsData.appearance.descriptionFont.weight}
                      onChange={(e) => updateValue(['appearance', 'descriptionFont', 'weight'], e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    >
                      <option value="normal">Normal</option>
                      <option value="medium">Medium</option>
                      <option value="semibold">Semibold</option>
                      <option value="bold">Bold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Rəng</label>
                    <ColorPicker
                      color={skillsData.appearance.descriptionFont.color}
                      onChangeComplete={(color) => updateValue(['appearance', 'descriptionFont', 'color'], color.hex)}
                    />
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Kart Görünüşü</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Fon Rəngi</label>
                    <ColorPicker
                      color={skillsData.appearance.cardBackground}
                      onChangeComplete={(color) => updateValue(['appearance', 'cardBackground'], color.hex)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Künc Radius (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.cardBorderRadius}
                      onChange={(e) => updateValue(['appearance', 'cardBorderRadius'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Padding (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.cardPadding}
                      onChange={(e) => updateValue(['appearance', 'cardPadding'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">İkon Ölçüsü (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.iconSize}
                      onChange={(e) => updateValue(['appearance', 'iconSize'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">İkon Radius (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.iconBorderRadius}
                      onChange={(e) => updateValue(['appearance', 'iconBorderRadius'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Boşluq (px)</label>
                    <input
                      type="number"
                      value={skillsData.appearance.spacing}
                      onChange={(e) => updateValue(['appearance', 'spacing'], parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
          >
            <FaSave />
            {saving ? 'Saxlanılır...' : 'Bütün Dəyişiklikləri Yadda Saxla'}
          </button>
        </div>

        <PreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          title="Skills Bölməsi"
          componentName="skills"
          previewData={skillsData}
        />
      </div>
    </AdminLayout>
  );
}
