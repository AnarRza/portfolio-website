'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaEdit, FaPalette, FaFont, FaArrowUp, FaArrowDown, FaQuestionCircle, FaEye } from 'react-icons/fa';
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

interface FAQItem {
  id: number;
  question: LocalizedText;
  answer: LocalizedText;
  enabled: boolean;
  order: number;
}

interface FAQConfig {
  title: LocalizedText;
  items: FAQItem[];
  appearance: {
    titleFont: FontConfig;
    questionFont: FontConfig;
    answerFont: FontConfig;
    backgroundColor: string;
    cardBackground: string;
    cardBorderRadius: number;
    cardPadding: number;
    cardShadow: string;
    iconColor: string;
    iconBackgroundColor: string;
    iconBorderRadius: number;
    spacing: number;
  };
}

const defaultFAQConfig: FAQConfig = {
  title: { az: "Sual & Cavab", en: "Question & Answer", ru: "Вопросы и Ответы" },
  items: [
    {
      id: 1,
      question: { az: "Yeni Sual", en: "New Question", ru: "Новый Вопрос" },
      answer: { az: "Yeni Cavab", en: "New Answer", ru: "Новый Ответ" },
      enabled: true,
      order: 1
    }
  ],
  appearance: {
    titleFont: { family: "Inter", size: 48, weight: "bold", color: "#111827" },
    questionFont: { family: "Inter", size: 18, weight: "bold", color: "#111827" },
    answerFont: { family: "Inter", size: 16, weight: "normal", color: "#374151" },
    backgroundColor: "#FFFFFF",
    cardBackground: "#FFFFFF",
    cardBorderRadius: 12,
    cardPadding: 24,
    cardShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
    iconColor: "#FFFFFF",
    iconBackgroundColor: "#000000",
    iconBorderRadius: 8,
    spacing: 16
  }
};

const fontWeights = ['normal', 'medium', 'semibold', 'bold'];
const fontFamilies = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat'];

export default function AdminFAQPage() {
  const [faqData, setFaqData] = useState<FAQConfig>(defaultFAQConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchFAQData();
  }, []);

  const fetchFAQData = async () => {
    try {
      const res = await fetch('/api/admin/faq');
      if (res.ok) {
        const data = await res.json();
        setFaqData({
          title: data?.title?.az ? data.title : defaultFAQConfig.title,
          items: Array.isArray(data?.items) ? data.items : [],
          appearance: data?.appearance?.titleFont ? data.appearance : defaultFAQConfig.appearance,
        });
      }
    } catch (error) {
      console.error('Failed to fetch FAQ config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/faq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(faqData),
      });

      if (res.ok) {
        alert('FAQ parametrləri uğurla yeniləndi! ✅');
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
    section: keyof FAQConfig,
    field: string,
    lang: keyof LocalizedText,
    value: string,
    index?: number
  ) => {
    setFaqData(prevConfig => {
      const newConfig = { ...prevConfig };
      if (index !== undefined && section === 'items') {
        const items = [...newConfig.items];
        if (items[index]) {
          (items[index] as any)[field][lang] = value;
        }
        newConfig.items = items;
      } else {
        (newConfig[section] as any)[field][lang] = value;
      }
      return newConfig;
    });
  };

  const updateNestedData = (
    section: keyof FAQConfig,
    field: string,
    value: any,
    index?: number,
    subField?: string
  ) => {
    setFaqData(prevConfig => {
      const newConfig = { ...prevConfig };
      if (index !== undefined && section === 'items') {
        const items = [...newConfig.items];
        if (items[index]) {
          if (subField) {
            (items[index] as any)[field][subField] = value;
          } else {
            (items[index] as any)[field] = value;
          }
        }
        newConfig.items = items;
      } else if (subField) {
        (newConfig[section] as any)[field][subField] = value;
      } else {
        (newConfig[section] as any)[field] = value;
      }
      return newConfig;
    });
  };

  const updateFontConfig = (
    fontSection: 'titleFont' | 'questionFont' | 'answerFont',
    field: keyof FontConfig,
    value: any
  ) => {
    setFaqData(prevConfig => ({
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

  const addFAQItem = () => {
    setFaqData(prevConfig => ({
      ...prevConfig,
      items: [
        ...prevConfig.items,
        {
          id: Date.now(),
          question: { az: '', en: '', ru: '' },
          answer: { az: '', en: '', ru: '' },
          order: prevConfig.items.length + 1,
          enabled: true,
        },
      ],
    }));
  };

  const removeFAQItem = (id: number) => {
    setFaqData(prevConfig => ({
      ...prevConfig,
      items: prevConfig.items.filter(item => item.id !== id),
    }));
  };

  const moveFAQItem = (index: number, direction: 'up' | 'down') => {
    setFaqData(prevConfig => {
      const newConfig = { ...prevConfig };
      const items = [...newConfig.items];
      const item = items[index];

      if (direction === 'up' && index > 0) {
        items[index] = items[index - 1];
        items[index - 1] = item;
      } else if (direction === 'down' && index < items.length - 1) {
        items[index] = items[index + 1];
        items[index + 1] = item;
      }

      const updatedItems = items.map((item, idx) => ({ ...item, order: idx + 1 }));
      newConfig.items = updatedItems;
      return newConfig;
    });
  };

  const renderLocalizedInput = (
    section: keyof FAQConfig,
    field: string,
    value: LocalizedText,
    label: string,
    index?: number,
    isTextarea: boolean = false
  ) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
      {['az', 'en', 'ru'].map(lang => (
        isTextarea ? (
          <textarea
            key={lang}
            placeholder={`${label} (${lang.toUpperCase()})`}
            value={value[lang as keyof LocalizedText] || ''}
            onChange={(e) => updateLocalizedText(section, field, lang as keyof LocalizedText, e.target.value, index)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500 h-20 resize-none"
            rows={3}
          />
        ) : (
          <input
            key={lang}
            type="text"
            placeholder={`${label} (${lang.toUpperCase()})`}
            value={value[lang as keyof LocalizedText] || ''}
            onChange={(e) => updateLocalizedText(section, field, lang as keyof LocalizedText, e.target.value, index)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
          />
        )
      ))}
    </div>
  );

  const renderFontConfig = (fontSection: 'titleFont' | 'questionFont' | 'answerFont', label: string) => (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold mb-4">{label}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Font Ailəsi</label>
          <select
            value={faqData.appearance[fontSection].family}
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
            value={faqData.appearance[fontSection].size}
            onChange={(e) => updateFontConfig(fontSection, 'size', parseInt(e.target.value))}
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Çəki</label>
          <select
            value={faqData.appearance[fontSection].weight}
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
            color={faqData.appearance[fontSection].color}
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
    { id: 'items', label: 'Sual & Cavablar', icon: FaQuestionCircle },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            FAQ İdarəetməsi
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
                {renderLocalizedInput('title', 'title', faqData.title, 'Başlıq')}
              </div>
            </div>
          )}

          {activeTab === 'items' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Sual & Cavablar</h2>
                <button
                  onClick={addFAQItem}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FaPlus /> Yeni Sual & Cavab Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {faqData.items
                  .sort((a, b) => a.order - b.order)
                  .map((item, index) => (
                    <div key={item.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 relative">
                      <div className="absolute top-2 right-2 flex space-x-2">
                        <button
                          onClick={() => moveFAQItem(index, 'up')}
                          disabled={index === 0}
                          className="text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          title="Yuxarı Çək"
                        >
                          <FaArrowUp />
                        </button>
                        <button
                          onClick={() => moveFAQItem(index, 'down')}
                          disabled={index === faqData.items.length - 1}
                          className="text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          title="Aşağı Çək"
                        >
                          <FaArrowDown />
                        </button>
                        <button
                          onClick={() => removeFAQItem(item.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Sil"
                        >
                          <FaTrash />
                        </button>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Sual</label>
                        {renderLocalizedInput('items', 'question', item.question, 'Sual', index)}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Cavab</label>
                        {renderLocalizedInput('items', 'answer', item.answer, 'Cavab', index, true)}
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) => updateNestedData('items', 'enabled', e.target.checked, index)}
                          className="rounded"
                        />
                        <label>Aktivdir</label>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">Görünüş Parametrləri</h2>

              {renderFontConfig('titleFont', 'Baş Başlıq Şrifti')}
              {renderFontConfig('questionFont', 'Sual Şrifti')}
              {renderFontConfig('answerFont', 'Cavab Şrifti')}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Bölmə Fon Rəngi</label>
                  <ColorPicker
                    color={faqData.appearance.backgroundColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'backgroundColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Fon Rəngi</label>
                  <ColorPicker
                    color={faqData.appearance.cardBackground}
                    onChangeComplete={(color) => updateNestedData('appearance', 'cardBackground', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Künc Radius (px)</label>
                  <input
                    type="number"
                    value={faqData.appearance.cardBorderRadius}
                    onChange={(e) => updateNestedData('appearance', 'cardBorderRadius', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Padding (px)</label>
                  <input
                    type="number"
                    value={faqData.appearance.cardPadding}
                    onChange={(e) => updateNestedData('appearance', 'cardPadding', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Kölgəsi</label>
                  <input
                    type="text"
                    value={faqData.appearance.cardShadow}
                    onChange={(e) => updateNestedData('appearance', 'cardShadow', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="0 4px 6px rgba(0, 0, 0, 0.1)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">İkon Rəngi</label>
                  <ColorPicker
                    color={faqData.appearance.iconColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'iconColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">İkon Fon Rəngi</label>
                  <ColorPicker
                    color={faqData.appearance.iconBackgroundColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'iconBackgroundColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">İkon Künc Radius (px)</label>
                  <input
                    type="number"
                    value={faqData.appearance.iconBorderRadius}
                    onChange={(e) => updateNestedData('appearance', 'iconBorderRadius', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Boşluq (px)</label>
                  <input
                    type="number"
                    value={faqData.appearance.spacing}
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
          title="FAQ Bölməsi"
          componentName="faq"
          previewData={faqData}
        />
      </div>
    </AdminLayout>
  );
}
