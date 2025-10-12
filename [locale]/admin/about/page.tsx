'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { 
  FaSave, FaPlus, FaTrash, FaEdit, FaPalette, FaFont, FaArrowUp, FaArrowDown, 
  FaBriefcase, FaCheckCircle, FaSmile, FaTrophy, FaCode, FaPalette as FaPaletteIcon,
  FaServer, FaBullhorn, FaRocket, FaLayerGroup, FaSearch, FaLightbulb, 
  FaStar, FaHandshake, FaChartLine, FaEye, FaImage, FaCog
} from 'react-icons/fa';
import ColorPicker from '@/components/admin/ColorPicker';
import PreviewModal from '@/components/admin/PreviewModal';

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

const fontWeights = ['normal', 'medium', 'semibold', 'bold'];
const fontFamilies = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins'];
const availableIcons = [
  'FaBriefcase', 'FaCheckCircle', 'FaSmile', 'FaTrophy', 'FaCode', 'FaPalette',
  'FaServer', 'FaBullhorn', 'FaRocket', 'FaLayerGroup', 'FaSearch', 'FaLightbulb',
  'FaStar', 'FaHandshake', 'FaChartLine'
];

export default function AdminAboutPage() {
  const [aboutData, setAboutData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const res = await fetch('/api/about');
      if (res.ok) {
        const data = await res.json();
        setAboutData(data);
      } else {
        console.error('Failed to fetch about data, using defaults');
        
        const defaultData = {
          hero: {
            title: { az: '', en: '', ru: '' },
            subtitle: { az: '', en: '', ru: '' },
            description: { az: '', en: '', ru: '' },
            image: '',
            backgroundColor: '#f3f4f6',
            titleFont: { family: 'Inter', size: 48, weight: 'bold', color: '#1f2937' },
            subtitleFont: { family: 'Inter', size: 24, weight: 'medium', color: '#6b7280' }
          },
          stats: { enabled: true, items: [] },
          expertise: { enabled: true, title: { az: '', en: '', ru: '' }, items: [] },
          journey: { enabled: true, title: { az: '', en: '', ru: '' }, items: [] },
          values: { enabled: true, title: { az: '', en: '', ru: '' }, items: [] },
          workProcess: { enabled: true, title: { az: '', en: '', ru: '' }, steps: [] },
          cta: { enabled: true, title: { az: '', en: '', ru: '' }, buttonText: { az: '', en: '', ru: '' }, buttonLink: '' }
        };
        setAboutData(defaultData);
      }
    } catch (error) {
      console.error('Failed to fetch about data:', error);
      
      const defaultData = {
        hero: {
          title: { az: '', en: '', ru: '' },
          subtitle: { az: '', en: '', ru: '' },
          description: { az: '', en: '', ru: '' },
          image: '',
          backgroundColor: '#f3f4f6',
          titleFont: { family: 'Inter', size: 48, weight: 'bold', color: '#1f2937' },
          subtitleFont: { family: 'Inter', size: 24, weight: 'medium', color: '#6b7280' }
        },
        stats: { enabled: true, items: [] },
        expertise: { enabled: true, title: { az: '', en: '', ru: '' }, items: [] },
        journey: { enabled: true, title: { az: '', en: '', ru: '' }, items: [] },
        values: { enabled: true, title: { az: '', en: '', ru: '' }, items: [] },
        workProcess: { enabled: true, title: { az: '', en: '', ru: '' }, steps: [] },
        cta: { enabled: true, title: { az: '', en: '', ru: '' }, buttonText: { az: '', en: '', ru: '' }, buttonLink: '' }
      };
      setAboutData(defaultData);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/about', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aboutData),
      });

      if (res.ok) {
        alert('About parametrləri uğurla yeniləndi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const updateLocalizedText = (path: string, lang: string, value: string) => {
    setAboutData((prev: any) => {
      const newData = { ...prev };
      const keys = path.split('.');
      let obj = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!obj[keys[i]]) obj[keys[i]] = {};
        obj = obj[keys[i]];
      }
      
      const lastKey = keys[keys.length - 1];
      if (!obj[lastKey]) obj[lastKey] = { az: '', en: '', ru: '' };
      obj[lastKey][lang] = value;
      
      return newData;
    });
  };

  const updateValue = (path: string, value: any) => {
    setAboutData((prev: any) => {
      const newData = { ...prev };
      const keys = path.split('.');
      let obj = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!obj[keys[i]]) obj[keys[i]] = {};
        obj = obj[keys[i]];
      }
      
      obj[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const updateArrayItem = (arrayPath: string, index: number, field: string, value: any, lang?: string) => {
    setAboutData((prev: any) => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let obj = newData;
      
      for (const key of keys) {
        obj = obj[key];
      }
      
      if (lang && obj[index][field]) {
        obj[index][field][lang] = value;
      } else {
        obj[index][field] = value;
      }
      
      return newData;
    });
  };

  const addArrayItem = (arrayPath: string, newItem: any) => {
    setAboutData((prev: any) => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let obj = newData;
      
      for (const key of keys) {
        obj = obj[key];
      }
      
      obj.push(newItem);
      return newData;
    });
  };

  const removeArrayItem = (arrayPath: string, id: number) => {
    setAboutData((prev: any) => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let obj = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]];
      }
      
      const arrayKey = keys[keys.length - 1];
      obj[arrayKey] = obj[arrayKey].filter((item: any) => item.id !== id);
      
      return newData;
    });
  };

  const moveArrayItem = (arrayPath: string, index: number, direction: 'up' | 'down') => {
    setAboutData((prev: any) => {
      const newData = { ...prev };
      const keys = arrayPath.split('.');
      let obj = newData;
      
      for (const key of keys) {
        obj = obj[key];
      }
      
      if (direction === 'up' && index > 0) {
        [obj[index], obj[index - 1]] = [obj[index - 1], obj[index]];
      } else if (direction === 'down' && index < obj.length - 1) {
        [obj[index], obj[index + 1]] = [obj[index + 1], obj[index]];
      }

      obj.forEach((item: any, idx: number) => {
        item.order = idx + 1;
      });
      
      return newData;
    });
  };

  const updateFontConfig = (fontSection: string, field: string, value: any) => {
    setAboutData((prev: any) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        [fontSection]: {
          ...prev.appearance[fontSection],
          [field]: value,
        },
      },
    }));
  };

  const renderLocalizedInput = (path: string, label: string, isTextarea: boolean = false) => {
    const getValue = (lang: string) => {
      const keys = path.split('.');
      let obj = aboutData;
      for (const key of keys) {
        obj = obj?.[key];
      }
      return obj?.[lang] || '';
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
        {['az', 'en', 'ru'].map(lang => (
          isTextarea ? (
            <textarea
              key={lang}
              placeholder={`${label} (${lang.toUpperCase()})`}
              value={getValue(lang)}
              onChange={(e) => updateLocalizedText(path, lang, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500 h-32 resize-none"
              rows={4}
            />
          ) : (
            <input
              key={lang}
              type="text"
              placeholder={`${label} (${lang.toUpperCase()})`}
              value={getValue(lang)}
              onChange={(e) => updateLocalizedText(path, lang, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
            />
          )
        ))}
      </div>
    );
  };

  const renderFontConfig = (fontSection: string, label: string) => (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold mb-4">{label}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Font Ailəsi</label>
          <select
            value={aboutData.appearance[fontSection]?.family}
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
            value={aboutData.appearance[fontSection]?.size}
            onChange={(e) => updateFontConfig(fontSection, 'size', parseInt(e.target.value))}
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Çəki</label>
          <select
            value={aboutData.appearance[fontSection]?.weight}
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
            color={aboutData.appearance[fontSection]?.color}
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

  if (!aboutData) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-100 mb-4">About data yüklənmədi</p>
          <button
            onClick={fetchAboutData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Yenidən Yüklə
          </button>
        </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: 'hero', label: 'Hero', icon: FaImage },
    { id: 'stats', label: 'Statistika', icon: FaChartLine },
    { id: 'expertise', label: 'Mütəxəssislik', icon: FaCode },
    { id: 'journey', label: 'Səyahət', icon: FaRocket },
    { id: 'values', label: 'Dəyərlər', icon: FaStar },
    { id: 'cta', label: 'CTA', icon: FaBullhorn },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            About İdarəetməsi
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

        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700 mb-4 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-4 text-sm font-medium flex items-center gap-2 whitespace-nowrap ${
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

          {activeTab === 'hero' && aboutData.hero && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Hero Bölməsi</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={aboutData.hero.enabled}
                    onChange={(e) => updateValue('hero.enabled', e.target.checked)}
                    className="rounded"
                  />
                  Aktivdir
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Başlıq</label>
                {renderLocalizedInput('hero.title', 'Başlıq')}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Alt Başlıq</label>
                {renderLocalizedInput('hero.subtitle', 'Alt Başlıq')}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Şəkil URL</label>
                <input
                  type="url"
                  value={aboutData.hero.image}
                  onChange={(e) => updateValue('hero.image', e.target.value)}
                  className="w-full px-4 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Giriş Məzmunu</label>
                {renderLocalizedInput('introduction.content', 'Məzmun', true)}
              </div>
            </div>
          )}

          {activeTab === 'stats' && aboutData.stats && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Statistika</h2>
                <button
                  onClick={() => addArrayItem('stats', {
                    id: Date.now(),
                    number: '0+',
                    label: { az: '', en: '', ru: '' },
                    icon: 'FaStar',
                    color: '#3B82F6',
                    enabled: true,
                    order: aboutData.stats.length + 1
                  })}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <FaPlus /> Yeni Stat
                </button>
              </div>

              <div className="space-y-4">
                {aboutData.stats
                  .sort((a: any, b: any) => a.order - b.order)
                  .map((stat: any, index: number) => (
                    <div key={stat.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => moveArrayItem('stats', index, 'up')}
                            disabled={index === 0}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowUp />
                          </button>
                          <button
                            onClick={() => moveArrayItem('stats', index, 'down')}
                            disabled={index === aboutData.stats.length - 1}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowDown />
                          </button>
                        </div>
                        <div className="flex gap-2 items-center">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={stat.enabled}
                              onChange={(e) => updateArrayItem('stats', index, 'enabled', e.target.checked)}
                              className="rounded"
                            />
                            Aktiv
                          </label>
                          <button
                            onClick={() => removeArrayItem('stats', stat.id)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Rəqəm</label>
                          <input
                            type="text"
                            value={stat.number}
                            onChange={(e) => updateArrayItem('stats', index, 'number', e.target.value)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            placeholder="5+"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">İkon</label>
                          <select
                            value={stat.icon}
                            onChange={(e) => updateArrayItem('stats', index, 'icon', e.target.value)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          >
                            {availableIcons.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Rəng</label>
                        <ColorPicker
                          color={stat.color}
                          onChangeComplete={(color) => updateArrayItem('stats', index, 'color', color.hex)}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Etiket</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <input
                              key={lang}
                              type="text"
                              placeholder={lang.toUpperCase()}
                              value={stat.label[lang]}
                              onChange={(e) => updateArrayItem('stats', index, 'label', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'expertise' && aboutData.expertise && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Mütəxəssislik</h2>
                <button
                  onClick={() => addArrayItem('expertise.items', {
                    id: Date.now(),
                    title: { az: '', en: '', ru: '' },
                    description: { az: '', en: '', ru: '' },
                    icon: 'FaCode',
                    color: '#3B82F6',
                    enabled: true,
                    order: aboutData.expertise.items.length + 1
                  })}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <FaPlus /> Yeni Mütəxəssislik
                </button>
              </div>

              <div className="space-y-4">
                {aboutData.expertise.items
                  .sort((a: any, b: any) => a.order - b.order)
                  .map((item: any, index: number) => (
                    <div key={item.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => moveArrayItem('expertise.items', index, 'up')}
                            disabled={index === 0}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowUp />
                          </button>
                          <button
                            onClick={() => moveArrayItem('expertise.items', index, 'down')}
                            disabled={index === aboutData.expertise.items.length - 1}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowDown />
                          </button>
                        </div>
                        <div className="flex gap-2 items-center">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={item.enabled}
                              onChange={(e) => updateArrayItem('expertise.items', index, 'enabled', e.target.checked)}
                              className="rounded"
                            />
                            Aktiv
                          </label>
                          <button
                            onClick={() => removeArrayItem('expertise.items', item.id)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Başlıq</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <input
                              key={lang}
                              type="text"
                              placeholder={lang.toUpperCase()}
                              value={item.title[lang]}
                              onChange={(e) => updateArrayItem('expertise.items', index, 'title', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Təsvir</label>
                        <div className="grid grid-cols-1 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <textarea
                              key={lang}
                              placeholder={`Təsvir (${lang.toUpperCase()})`}
                              value={item.description[lang]}
                              onChange={(e) => updateArrayItem('expertise.items', index, 'description', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white h-24 resize-none"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">İkon</label>
                          <select
                            value={item.icon}
                            onChange={(e) => updateArrayItem('expertise.items', index, 'icon', e.target.value)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          >
                            {availableIcons.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Rəng</label>
                          <ColorPicker
                            color={item.color}
                            onChangeComplete={(color) => updateArrayItem('expertise.items', index, 'color', color.hex)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'journey' && aboutData.journey && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Səyahət / Timeline</h2>
                <button
                  onClick={() => addArrayItem('journey.milestones', {
                    id: Date.now(),
                    year: '2024',
                    title: { az: '', en: '', ru: '' },
                    description: { az: '', en: '', ru: '' },
                    icon: 'FaRocket',
                    enabled: true,
                    order: aboutData.journey.milestones.length + 1
                  })}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <FaPlus /> Yeni Milestone
                </button>
              </div>

              <div className="space-y-4">
                {aboutData.journey.milestones
                  .sort((a: any, b: any) => a.order - b.order)
                  .map((milestone: any, index: number) => (
                    <div key={milestone.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => moveArrayItem('journey.milestones', index, 'up')}
                            disabled={index === 0}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowUp />
                          </button>
                          <button
                            onClick={() => moveArrayItem('journey.milestones', index, 'down')}
                            disabled={index === aboutData.journey.milestones.length - 1}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowDown />
                          </button>
                        </div>
                        <div className="flex gap-2 items-center">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={milestone.enabled}
                              onChange={(e) => updateArrayItem('journey.milestones', index, 'enabled', e.target.checked)}
                              className="rounded"
                            />
                            Aktiv
                          </label>
                          <button
                            onClick={() => removeArrayItem('journey.milestones', milestone.id)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">İl</label>
                          <input
                            type="text"
                            value={milestone.year}
                            onChange={(e) => updateArrayItem('journey.milestones', index, 'year', e.target.value)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">İkon</label>
                          <select
                            value={milestone.icon}
                            onChange={(e) => updateArrayItem('journey.milestones', index, 'icon', e.target.value)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          >
                            {availableIcons.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Başlıq</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <input
                              key={lang}
                              type="text"
                              placeholder={lang.toUpperCase()}
                              value={milestone.title[lang]}
                              onChange={(e) => updateArrayItem('journey.milestones', index, 'title', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Təsvir</label>
                        <div className="grid grid-cols-1 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <textarea
                              key={lang}
                              placeholder={`Təsvir (${lang.toUpperCase()})`}
                              value={milestone.description[lang]}
                              onChange={(e) => updateArrayItem('journey.milestones', index, 'description', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white h-20 resize-none"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'values' && aboutData.values && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Dəyərlər</h2>
                <button
                  onClick={() => addArrayItem('values.items', {
                    id: Date.now(),
                    title: { az: '', en: '', ru: '' },
                    description: { az: '', en: '', ru: '' },
                    icon: 'FaStar',
                    color: '#3B82F6',
                    enabled: true,
                    order: aboutData.values.items.length + 1
                  })}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <FaPlus /> Yeni Dəyər
                </button>
              </div>

              <div className="space-y-4">
                {aboutData.values.items
                  .sort((a: any, b: any) => a.order - b.order)
                  .map((value: any, index: number) => (
                    <div key={value.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => moveArrayItem('values.items', index, 'up')}
                            disabled={index === 0}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowUp />
                          </button>
                          <button
                            onClick={() => moveArrayItem('values.items', index, 'down')}
                            disabled={index === aboutData.values.items.length - 1}
                            className="p-2 text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          >
                            <FaArrowDown />
                          </button>
                        </div>
                        <div className="flex gap-2 items-center">
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={value.enabled}
                              onChange={(e) => updateArrayItem('values.items', index, 'enabled', e.target.checked)}
                              className="rounded"
                            />
                            Aktiv
                          </label>
                          <button
                            onClick={() => removeArrayItem('values.items', value.id)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Başlıq</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <input
                              key={lang}
                              type="text"
                              placeholder={lang.toUpperCase()}
                              value={value.title[lang]}
                              onChange={(e) => updateArrayItem('values.items', index, 'title', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Təsvir</label>
                        <div className="grid grid-cols-1 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <textarea
                              key={lang}
                              placeholder={`Təsvir (${lang.toUpperCase()})`}
                              value={value.description[lang]}
                              onChange={(e) => updateArrayItem('values.items', index, 'description', e.target.value, lang)}
                              className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white h-20 resize-none"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">İkon</label>
                          <select
                            value={value.icon}
                            onChange={(e) => updateArrayItem('values.items', index, 'icon', e.target.value)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          >
                            {availableIcons.map(icon => (
                              <option key={icon} value={icon}>{icon}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Rəng</label>
                          <ColorPicker
                            color={value.color}
                            onChangeComplete={(color) => updateArrayItem('values.items', index, 'color', color.hex)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'cta' && aboutData.cta && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Call-to-Action</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={aboutData.cta.enabled}
                    onChange={(e) => updateValue('cta.enabled', e.target.checked)}
                    className="rounded"
                  />
                  Aktivdir
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Başlıq</label>
                {renderLocalizedInput('cta.title', 'Başlıq')}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Təsvir</label>
                {renderLocalizedInput('cta.description', 'Təsvir', true)}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Düymə Mətni</label>
                {renderLocalizedInput('cta.buttonText', 'Düymə Mətni')}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Düymə Link</label>
                <input
                  type="text"
                  value={aboutData.cta.buttonLink}
                  onChange={(e) => updateValue('cta.buttonLink', e.target.value)}
                  className="w-full px-4 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="/contact"
                />
              </div>
            </div>
          )}

          {activeTab === 'appearance' && aboutData.appearance && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">Görünüş Parametrləri</h2>

              {renderFontConfig('heroTitleFont', 'Hero Başlıq Şrifti')}
              {renderFontConfig('heroSubtitleFont', 'Hero Alt Başlıq Şrifti')}
              {renderFontConfig('sectionTitleFont', 'Bölmə Başlıq Şrifti')}
              {renderFontConfig('contentFont', 'Məzmun Şrifti')}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fon Rəngi</label>
                  <ColorPicker
                    color={aboutData.appearance.backgroundColor}
                    onChangeComplete={(color) => updateValue('appearance.backgroundColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Bölmə Fon Rəngi</label>
                  <ColorPicker
                    color={aboutData.appearance.sectionBackgroundColor}
                    onChangeComplete={(color) => updateValue('appearance.sectionBackgroundColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Fon Rəngi</label>
                  <ColorPicker
                    color={aboutData.appearance.cardBackground}
                    onChangeComplete={(color) => updateValue('appearance.cardBackground', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Accent Rəngi</label>
                  <ColorPicker
                    color={aboutData.appearance.accentColor}
                    onChangeComplete={(color) => updateValue('appearance.accentColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Border Radius (px)</label>
                  <input
                    type="number"
                    value={aboutData.appearance.cardBorderRadius}
                    onChange={(e) => updateValue('appearance.cardBorderRadius', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Padding (px)</label>
                  <input
                    type="number"
                    value={aboutData.appearance.cardPadding}
                    onChange={(e) => updateValue('appearance.cardPadding', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Boşluq (px)</label>
                  <input
                    type="number"
                    value={aboutData.appearance.spacing}
                    onChange={(e) => updateValue('appearance.spacing', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Kölgəsi</label>
                  <input
                    type="text"
                    value={aboutData.appearance.cardShadow}
                    onChange={(e) => updateValue('appearance.cardShadow', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <PreviewModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          title="About Bölməsi"
          componentName="about"
          previewData={aboutData}
        />
      </div>
    </AdminLayout>
  );
}
