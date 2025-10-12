'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaEye } from 'react-icons/fa';

interface LocalizedText {
  az: string;
  en: string;
  ru: string;
}

export default function FooterConfigPage() {
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'appearance'>('content');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/footer-config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      }
    } catch (error) {
      console.error('Failed to fetch config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!config) return;

    setSaving(true);
    try {
      const res = await fetch('/api/footer-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (res.ok) {
        alert('Footer konfiqurasiyası saxlanıldı!');
      } else {
        alert('Xəta baş verdi!');
      }
    } catch (error) {
      console.error('Failed to save:', error);
      alert('Xəta baş verdi!');
    } finally {
      setSaving(false);
    }
  };

  const addSocialMedia = () => {
    setConfig({
      ...config,
      socialMedia: [
        ...config.socialMedia,
        {
          id: Date.now().toString(),
          platform: 'new',
          icon: 'FaGlobe',
          url: '',
          enabled: true,
          order: config.socialMedia.length + 1
        }
      ]
    });
  };

  const updateSocialMedia = (id: string, updates: any) => {
    setConfig({
      ...config,
      socialMedia: config.socialMedia.map((item: any) =>
        item.id === id ? { ...item, ...updates } : item
      )
    });
  };

  const deleteSocialMedia = (id: string) => {
    if (!confirm('Silmək istədiyinizə əminsiniz?')) return;
    setConfig({
      ...config,
      socialMedia: config.socialMedia.filter((item: any) => item.id !== id)
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">Yüklənir...</div>
      </AdminLayout>
    );
  }

  if (!config) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">Konfiqurasiya tapılmadı</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Footer İdarəetməsi
          </h1>
          <p className="text-gray-600 dark:text-gray-100">
            Footer məzmunu, görünüşü və sosial media linklərini idarə edin
          </p>
        </div>

        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('content')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'content'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-100'
            }`}
          >
            Məzmun
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'appearance'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-100'
            }`}
          >
            Görünüş
          </button>
        </div>

        {activeTab === 'content' && (
          <div className="space-y-6">

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Brend
              </h2>
              <div className="space-y-4">
                {(['az', 'en', 'ru'] as const).map((lang) => (
                  <div key={`name-${lang}`}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Ad ({lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={config.brand.name[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        brand: {
                          ...config.brand,
                          name: { ...config.brand.name, [lang]: e.target.value }
                        }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                ))}
                {(['az', 'en', 'ru'] as const).map((lang) => (
                  <div key={`desc-${lang}`}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Təsvir ({lang.toUpperCase()})
                    </label>
                    <textarea
                      value={config.brand.description[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        brand: {
                          ...config.brand,
                          description: { ...config.brand.description, [lang]: e.target.value }
                        }
                      })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Sosial Media
                </h2>
                <button
                  onClick={addSocialMedia}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <FaPlus /> Əlavə et
                </button>
              </div>
              <div className="space-y-3">
                {config.socialMedia.map((social: any) => (
                  <div key={social.id} className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <input
                      type="text"
                      placeholder="Platform"
                      value={social.platform}
                      onChange={(e) => updateSocialMedia(social.id, { platform: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Icon (FaFacebook)"
                      value={social.icon}
                      onChange={(e) => updateSocialMedia(social.id, { icon: e.target.value })}
                      className="w-40 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <input
                      type="url"
                      placeholder="URL"
                      value={social.url}
                      onChange={(e) => updateSocialMedia(social.id, { url: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={social.enabled}
                        onChange={(e) => updateSocialMedia(social.id, { enabled: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-50">Aktiv</span>
                    </label>
                    <button
                      onClick={() => deleteSocialMedia(social.id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Newsletter
                </h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.newsletter.enabled}
                    onChange={(e) => setConfig({
                      ...config,
                      newsletter: { ...config.newsletter, enabled: e.target.checked }
                    })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-50">Göstər</span>
                </label>
              </div>
              <div className="space-y-4">
                {(['az', 'en', 'ru'] as const).map((lang) => (
                  <div key={`nl-title-${lang}`}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Başlıq ({lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={config.newsletter.title[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        newsletter: {
                          ...config.newsletter,
                          title: { ...config.newsletter.title, [lang]: e.target.value }
                        }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Görünüş Ayarları
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(config.appearance).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  <input
                    type="color"
                    value={value as string}
                    onChange={(e) => setConfig({
                      ...config,
                      appearance: { ...config.appearance, [key]: e.target.value }
                    })}
                    className="w-full h-12 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-4 mt-6">
          <a
            href="/"
            target="_blank"
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            <FaEye /> Önizləmə
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <FaSave /> {saving ? 'Saxlanılır...' : 'Saxla'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}

