'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaSave, FaUndo, FaPalette, FaFont, FaEye } from 'react-icons/fa';
import AdminLayout from '@/components/layout/AdminLayout';

export default function ContactConfigPage() {
  const router = useRouter();
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/contact-config', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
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
    setSaving(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/contact-config', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(config)
      });

      if (res.ok) {
        alert('Konfiqurasiya yadda saxlanıldı!');
      } else {
        alert('Xəta baş verdi!');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Xəta baş verdi!');
    } finally {
      setSaving(false);
    }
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

  const tabs = [
    { id: 'hero', label: 'Hero Section', icon: FaEye },
    { id: 'form', label: 'Form Sahələri', icon: FaFont },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette }
  ];

  return (
    <AdminLayout>
      <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Contact Səhifəsi Konfiqurasiyası</h1>
        <div className="flex gap-4">
          <button
            onClick={() => fetchConfig()}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center gap-2"
          >
            <FaUndo /> Yenilə
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            <FaSave /> {saving ? 'Saxlanılır...' : 'Yadda saxla'}
          </button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'hero' && (
        <div className="space-y-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Hero Section</h2>
          
          <div>
            <label className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={config.hero?.enabled || false}
                onChange={(e) => setConfig({
                  ...config,
                  hero: { ...config.hero, enabled: e.target.checked }
                })}
                className="w-4 h-4"
              />
              <span className="font-semibold">Aktiv</span>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block mb-2 font-semibold">Başlıq (AZ)</label>
              <input
                type="text"
                value={config.hero?.title?.az || ''}
                onChange={(e) => setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    title: { ...config.hero?.title, az: e.target.value }
                  }
                })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold">Title (EN)</label>
              <input
                type="text"
                value={config.hero?.title?.en || ''}
                onChange={(e) => setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    title: { ...config.hero?.title, en: e.target.value }
                  }
                })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold">Заголовок (RU)</label>
              <input
                type="text"
                value={config.hero?.title?.ru || ''}
                onChange={(e) => setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    title: { ...config.hero?.title, ru: e.target.value }
                  }
                })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block mb-2 font-semibold">Alt başlıq (AZ)</label>
              <input
                type="text"
                value={config.hero?.subtitle?.az || ''}
                onChange={(e) => setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    subtitle: { ...config.hero?.subtitle, az: e.target.value }
                  }
                })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold">Subtitle (EN)</label>
              <input
                type="text"
                value={config.hero?.subtitle?.en || ''}
                onChange={(e) => setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    subtitle: { ...config.hero?.subtitle, en: e.target.value }
                  }
                })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold">Подзаголовок (RU)</label>
              <input
                type="text"
                value={config.hero?.subtitle?.ru || ''}
                onChange={(e) => setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    subtitle: { ...config.hero?.subtitle, ru: e.target.value }
                  }
                })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'form' && (
        <div className="space-y-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Form Sahələri</h2>
          
          {config.form?.fields && Object.keys(config.form.fields).map(fieldKey => {
            const field = config.form.fields[fieldKey];
            return (
              <div key={fieldKey} className="border p-4 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold capitalize">{fieldKey}</h3>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={field.enabled !== false}
                        onChange={(e) => {
                          const newConfig = { ...config };
                          newConfig.form.fields[fieldKey].enabled = e.target.checked;
                          setConfig(newConfig);
                        }}
                        className="w-4 h-4"
                      />
                      <span>Aktiv</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={field.required === true}
                        onChange={(e) => {
                          const newConfig = { ...config };
                          newConfig.form.fields[fieldKey].required = e.target.checked;
                          setConfig(newConfig);
                        }}
                        className="w-4 h-4"
                      />
                      <span>Məcburi</span>
                    </label>
                  </div>
                </div>
                
                {field.label && (
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block mb-1 text-sm">Label (AZ)</label>
                      <input
                        type="text"
                        value={field.label.az || ''}
                        onChange={(e) => {
                          const newConfig = { ...config };
                          newConfig.form.fields[fieldKey].label.az = e.target.value;
                          setConfig(newConfig);
                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm">Label (EN)</label>
                      <input
                        type="text"
                        value={field.label.en || ''}
                        onChange={(e) => {
                          const newConfig = { ...config };
                          newConfig.form.fields[fieldKey].label.en = e.target.value;
                          setConfig(newConfig);
                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-sm">Label (RU)</label>
                      <input
                        type="text"
                        value={field.label.ru || ''}
                        onChange={(e) => {
                          const newConfig = { ...config };
                          newConfig.form.fields[fieldKey].label.ru = e.target.value;
                          setConfig(newConfig);
                        }}
                        className="w-full px-3 py-2 border rounded text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'appearance' && (
        <div className="space-y-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Görünüş</h2>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold">Arxa fon rəngi</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={config.appearance?.backgroundColor || '#f9fafb'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, backgroundColor: e.target.value }
                  })}
                  className="w-16 h-10 rounded border"
                />
                <input
                  type="text"
                  value={config.appearance?.backgroundColor || '#f9fafb'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, backgroundColor: e.target.value }
                  })}
                  className="flex-1 px-4 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 font-semibold">Mətn rəngi</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={config.appearance?.textColor || '#1f2937'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, textColor: e.target.value }
                  })}
                  className="w-16 h-10 rounded border"
                />
                <input
                  type="text"
                  value={config.appearance?.textColor || '#1f2937'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, textColor: e.target.value }
                  })}
                  className="flex-1 px-4 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 font-semibold">Vurğu rəngi (Accent)</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={config.appearance?.accentColor || '#3b82f6'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, accentColor: e.target.value }
                  })}
                  className="w-16 h-10 rounded border"
                />
                <input
                  type="text"
                  value={config.appearance?.accentColor || '#3b82f6'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, accentColor: e.target.value }
                  })}
                  className="flex-1 px-4 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 font-semibold">Düymə rəngi</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={config.appearance?.buttonColor || '#3b82f6'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, buttonColor: e.target.value }
                  })}
                  className="w-16 h-10 rounded border"
                />
                <input
                  type="text"
                  value={config.appearance?.buttonColor || '#3b82f6'}
                  onChange={(e) => setConfig({
                    ...config,
                    appearance: { ...config.appearance, buttonColor: e.target.value }
                  })}
                  className="flex-1 px-4 py-2 border rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </AdminLayout>
  );
}
