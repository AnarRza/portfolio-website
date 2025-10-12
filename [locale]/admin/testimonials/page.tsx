'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaEdit, FaPalette, FaFont, FaArrowUp, FaArrowDown, FaStar, FaQuoteLeft, FaEye, FaCheck, FaTimes, FaUser, FaBuilding } from 'react-icons/fa';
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

interface Testimonial {
  id: number;
  name: LocalizedText;
  role: LocalizedText;
  company: LocalizedText;
  text: LocalizedText;
  rating: number;
  avatar?: string;
  enabled: boolean;
  order: number;
  approved: boolean;
}

interface PendingReview {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  rating: number;
  text: string;
  submittedAt: string;
  status: 'pending';
}

interface TestimonialConfig {
  title: LocalizedText;
  subtitle: LocalizedText;
  testimonials: Testimonial[];
  showRating: boolean;
  showCompany: boolean;
  showAvatar: boolean;
  appearance: {
    titleFont: FontConfig;
    subtitleFont: FontConfig;
    nameFont: FontConfig;
    roleFont: FontConfig;
    textFont: FontConfig;
    backgroundColor: string;
    cardBackground: string;
    cardBorderRadius: number;
    cardPadding: number;
    cardShadow: string;
    quoteIconColor: string;
    starColor: string;
    navigationColor: string;
    spacing: number;
  };
}

const defaultTestimonialConfig: TestimonialConfig = {
  title: { az: "Müştəri Rəyləri", en: "Client Testimonials", ru: "Отзывы Клиентов" },
  subtitle: { az: "Müştərilərimizin bizimlə iş təcrübələrini oxuyun", en: "Read about our clients' experiences working with us", ru: "Прочитайте об опыте наших клиентов, работающих с нами" },
  testimonials: [],
  showRating: true,
  showCompany: true,
  showAvatar: true,
  appearance: {
    titleFont: { family: "Inter", size: 48, weight: "bold", color: "#111827" },
    subtitleFont: { family: "Inter", size: 18, weight: "normal", color: "#6B7280" },
    nameFont: { family: "Inter", size: 18, weight: "bold", color: "#111827" },
    roleFont: { family: "Inter", size: 14, weight: "normal", color: "#6B7280" },
    textFont: { family: "Inter", size: 20, weight: "normal", color: "#374151" },
    backgroundColor: "#F9FAFB",
    cardBackground: "#FFFFFF",
    cardBorderRadius: 16,
    cardPadding: 48,
    cardShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    quoteIconColor: "#3B82F6",
    starColor: "#FCD34D",
    navigationColor: "#3B82F6",
    spacing: 24
  }
};

const fontWeights = ['normal', 'medium', 'semibold', 'bold'];
const fontFamilies = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat'];

export default function AdminTestimonialsPage() {
  const [testimonialData, setTestimonialData] = useState<TestimonialConfig>(defaultTestimonialConfig);
  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('testimonials');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchTestimonialData();
  }, []);

  const fetchTestimonialData = async () => {
    try {
      const res = await fetch('/api/admin/testimonials');
      if (res.ok) {
        const data = await res.json();
        setTestimonialData({
          title: data.title || defaultTestimonialConfig.title,
          subtitle: data.subtitle || defaultTestimonialConfig.subtitle,
          testimonials: data.testimonials || [],
          showRating: data.showRating ?? true,
          showCompany: data.showCompany ?? true,
          showAvatar: data.showAvatar ?? true,
          appearance: data.appearance || defaultTestimonialConfig.appearance
        });
        setPendingReviews(data.pendingReviews || []);
      }
    } catch (error) {
      console.error('Failed to fetch testimonials config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testimonialData),
      });

      if (res.ok) {
        alert('Testimonials parametrləri uğurla yeniləndi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const handleApproveReview = async (reviewId: string) => {
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          reviewId: reviewId
        }),
      });

      if (res.ok) {
        alert('Rəy təsdiqləndi! ✅');
        fetchTestimonialData();
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  const handleRejectReview = async (reviewId: string) => {
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          reviewId: reviewId
        }),
      });

      if (res.ok) {
        alert('Rəy rədd edildi! ✅');
        fetchTestimonialData();
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  const updateLocalizedText = (
    section: keyof TestimonialConfig,
    field: string,
    lang: keyof LocalizedText,
    value: string,
    index?: number
  ) => {
    setTestimonialData(prevConfig => {
      const newConfig = { ...prevConfig };
      if (index !== undefined && section === 'testimonials') {
        const testimonials = [...newConfig.testimonials];
        if (testimonials[index]) {
          (testimonials[index] as any)[field][lang] = value;
        }
        newConfig.testimonials = testimonials;
      } else {
        (newConfig[section] as any)[field][lang] = value;
      }
      return newConfig;
    });
  };

  const updateNestedData = (
    section: keyof TestimonialConfig,
    field: string,
    value: any,
    index?: number,
    subField?: string
  ) => {
    setTestimonialData(prevConfig => {
      const newConfig = { ...prevConfig };
      if (index !== undefined && section === 'testimonials') {
        const testimonials = [...newConfig.testimonials];
        if (testimonials[index]) {
          if (subField) {
            (testimonials[index] as any)[field][subField] = value;
          } else {
            (testimonials[index] as any)[field] = value;
          }
        }
        newConfig.testimonials = testimonials;
      } else if (subField) {
        (newConfig[section] as any)[field][subField] = value;
      } else {
        (newConfig[section] as any)[field] = value;
      }
      return newConfig;
    });
  };

  const updateFontConfig = (
    fontSection: 'titleFont' | 'subtitleFont' | 'nameFont' | 'roleFont' | 'textFont',
    field: keyof FontConfig,
    value: any
  ) => {
    setTestimonialData(prevConfig => ({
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

  const addTestimonial = () => {
    setTestimonialData(prevConfig => ({
      ...prevConfig,
      testimonials: [
        ...prevConfig.testimonials,
        {
          id: Date.now(),
          name: { az: '', en: '', ru: '' },
          role: { az: '', en: '', ru: '' },
          company: { az: '', en: '', ru: '' },
          text: { az: '', en: '', ru: '' },
          rating: 5,
          avatar: '',
          enabled: true,
          order: prevConfig.testimonials.length + 1,
          approved: true,
        },
      ],
    }));
  };

  const removeTestimonial = (id: number) => {
    setTestimonialData(prevConfig => ({
      ...prevConfig,
      testimonials: prevConfig.testimonials.filter(item => item.id !== id),
    }));
  };

  const moveTestimonial = (index: number, direction: 'up' | 'down') => {
    setTestimonialData(prevConfig => {
      const newConfig = { ...prevConfig };
      const testimonials = [...newConfig.testimonials];
      const item = testimonials[index];

      if (direction === 'up' && index > 0) {
        testimonials[index] = testimonials[index - 1];
        testimonials[index - 1] = item;
      } else if (direction === 'down' && index < testimonials.length - 1) {
        testimonials[index] = testimonials[index + 1];
        testimonials[index + 1] = item;
      }

      const updatedTestimonials = testimonials.map((item, idx) => ({ ...item, order: idx + 1 }));
      newConfig.testimonials = updatedTestimonials;
      return newConfig;
    });
  };

  const renderLocalizedInput = (
    section: keyof TestimonialConfig,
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

  const renderFontConfig = (fontSection: 'titleFont' | 'subtitleFont' | 'nameFont' | 'roleFont' | 'textFont', label: string) => (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold mb-4">{label}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Font Ailəsi</label>
          <select
            value={testimonialData.appearance[fontSection].family}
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
            value={testimonialData.appearance[fontSection].size}
            onChange={(e) => updateFontConfig(fontSection, 'size', parseInt(e.target.value))}
            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Çəki</label>
          <select
            value={testimonialData.appearance[fontSection].weight}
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
            color={testimonialData.appearance[fontSection].color}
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
    { id: 'testimonials', label: 'Rəylər', icon: FaQuoteLeft },
    { id: 'pending', label: 'Gözləyən Rəylər', icon: FaStar },
    { id: 'settings', label: 'Parametrlər', icon: FaEdit },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Testimonials İdarəetməsi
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

          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Təsdiqlənmiş Rəylər</h2>
                <button
                  onClick={addTestimonial}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FaPlus /> Yeni Rəy Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {testimonialData.testimonials
                  .sort((a, b) => a.order - b.order)
                  .map((testimonial, index) => (
                    <div key={testimonial.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 relative">
                      <div className="absolute top-2 right-2 flex space-x-2">
                        <button
                          onClick={() => moveTestimonial(index, 'up')}
                          disabled={index === 0}
                          className="text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          title="Yuxarı Çək"
                        >
                          <FaArrowUp />
                        </button>
                        <button
                          onClick={() => moveTestimonial(index, 'down')}
                          disabled={index === testimonialData.testimonials.length - 1}
                          className="text-gray-700 dark:text-gray-300 hover:text-blue-600 disabled:opacity-50"
                          title="Aşağı Çək"
                        >
                          <FaArrowDown />
                        </button>
                        <button
                          onClick={() => removeTestimonial(testimonial.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Sil"
                        >
                          <FaTrash />
                        </button>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Ad Soyad</label>
                        {renderLocalizedInput('testimonials', 'name', testimonial.name, 'Ad Soyad', index)}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Vəzifə</label>
                        {renderLocalizedInput('testimonials', 'role', testimonial.role, 'Vəzifə', index)}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Şirkət</label>
                        {renderLocalizedInput('testimonials', 'company', testimonial.company, 'Şirkət', index)}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">Rəy</label>
                        {renderLocalizedInput('testimonials', 'text', testimonial.text, 'Rəy', index, true)}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Qiymətləndirmə</label>
                          <input
                            type="number"
                            min="1"
                            max="5"
                            value={testimonial.rating}
                            onChange={(e) => updateNestedData('testimonials', 'rating', parseInt(e.target.value), index)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Avatar URL</label>
                          <input
                            type="url"
                            value={testimonial.avatar || ''}
                            onChange={(e) => updateNestedData('testimonials', 'avatar', e.target.value, index)}
                            className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                            placeholder="https://example.com"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={testimonial.enabled}
                            onChange={(e) => updateNestedData('testimonials', 'enabled', e.target.checked, index)}
                            className="rounded"
                          />
                          Aktivdir
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={testimonial.approved}
                            onChange={(e) => updateNestedData('testimonials', 'approved', e.target.checked, index)}
                            className="rounded"
                          />
                          Təsdiqlənib
                        </label>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Gözləyən Rəylər ({pendingReviews.length})</h2>

              {pendingReviews.length === 0 ? (
                <div className="text-center py-12">
                  <FaStar className="mx-auto text-4xl text-gray-600 dark:text-gray-300 mb-4" />
                  <p className="text-gray-700 dark:text-gray-300">Gözləyən rəy yoxdur</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingReviews.map((review, index) => (
                    <div key={review.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            <FaUser />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{review.name}</h3>
                            <p className="text-sm text-gray-600">{review.email}</p>
                            {review.role && <p className="text-sm text-gray-700 dark:text-gray-300">{review.role}</p>}
                            {review.company && (
                              <div className="flex items-center gap-1 mt-1">
                                <FaBuilding className="w-3 h-3 text-gray-600 dark:text-gray-300" />
                                <span className="text-sm text-gray-700 dark:text-gray-300">{review.company}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 mb-2">
                            {Array.from({ length: 5 }, (_, i) => (
                              <FaStar
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? 'text-yellow-400' : 'text-gray-700 dark:text-gray-200'
                                }`}
                                fill={i < review.rating ? 'currentColor' : 'none'}
                              />
                            ))}
                          </div>
                          <p className="text-xs text-gray-700 dark:text-gray-300">
                            {new Date(review.submittedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <blockquote className="text-gray-700 dark:text-gray-50 italic mb-4 pl-4 border-l-4 border-blue-200">
                        &ldquo;{review.text}&rdquo;
                      </blockquote>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleApproveReview(review.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <FaCheck /> Təsdiqlə
                        </button>
                        <button
                          onClick={() => handleRejectReview(review.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                          <FaTimes /> Rədd Et
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">Ümumi Parametrlər</h2>
              
              <div>
                <label className="block text-sm font-medium mb-2">Başlıq</label>
                {renderLocalizedInput('title', 'title', testimonialData.title, 'Başlıq')}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Alt Başlıq</label>
                {renderLocalizedInput('subtitle', 'subtitle', testimonialData.subtitle, 'Alt Başlıq')}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={testimonialData.showRating}
                    onChange={(e) => updateNestedData('showRating', '', e.target.checked)}
                    className="rounded"
                  />
                  Qiymətləndirmə göstər
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={testimonialData.showCompany}
                    onChange={(e) => updateNestedData('showCompany', '', e.target.checked)}
                    className="rounded"
                  />
                  Şirkət göstər
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={testimonialData.showAvatar}
                    onChange={(e) => updateNestedData('showAvatar', '', e.target.checked)}
                    className="rounded"
                  />
                  Avatar göstər
                </label>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-4">Görünüş Parametrləri</h2>

              {renderFontConfig('titleFont', 'Baş Başlıq Şrifti')}
              {renderFontConfig('subtitleFont', 'Alt Başlıq Şrifti')}
              {renderFontConfig('nameFont', 'Ad Şrifti')}
              {renderFontConfig('roleFont', 'Vəzifə Şrifti')}
              {renderFontConfig('textFont', 'Rəy Şrifti')}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Bölmə Fon Rəngi</label>
                  <ColorPicker
                    color={testimonialData.appearance.backgroundColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'backgroundColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Fon Rəngi</label>
                  <ColorPicker
                    color={testimonialData.appearance.cardBackground}
                    onChangeComplete={(color) => updateNestedData('appearance', 'cardBackground', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Künc Radius (px)</label>
                  <input
                    type="number"
                    value={testimonialData.appearance.cardBorderRadius}
                    onChange={(e) => updateNestedData('appearance', 'cardBorderRadius', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Padding (px)</label>
                  <input
                    type="number"
                    value={testimonialData.appearance.cardPadding}
                    onChange={(e) => updateNestedData('appearance', 'cardPadding', parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Kart Kölgəsi</label>
                  <input
                    type="text"
                    value={testimonialData.appearance.cardShadow}
                    onChange={(e) => updateNestedData('appearance', 'cardShadow', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="0 20px 25px -5px rgba(0, 0, 0, 0.1)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Quote İkon Rəngi</label>
                  <ColorPicker
                    color={testimonialData.appearance.quoteIconColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'quoteIconColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Ulduz Rəngi</label>
                  <ColorPicker
                    color={testimonialData.appearance.starColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'starColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Naviqasiya Rəngi</label>
                  <ColorPicker
                    color={testimonialData.appearance.navigationColor}
                    onChangeComplete={(color) => updateNestedData('appearance', 'navigationColor', color.hex)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Boşluq (px)</label>
                  <input
                    type="number"
                    value={testimonialData.appearance.spacing}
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
          title="Testimonials Bölməsi"
          componentName="testimonials"
          previewData={testimonialData}
        />
      </div>
    </AdminLayout>
  );
}