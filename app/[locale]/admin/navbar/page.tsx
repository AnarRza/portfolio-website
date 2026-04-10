'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaGripVertical } from 'react-icons/fa';

interface LocalizedText {
  az: string;
  en: string;
  ru: string;
}

interface MenuItem {
  id: string;
  label: LocalizedText;
  href: string;
  order: number;
  enabled: boolean;
}

interface NavbarConfig {
  brand: LocalizedText;
  menuItems: MenuItem[];
  cta: {
    text: LocalizedText;
    href: string;
    enabled: boolean;
  };
}

export default function NavbarAdminPage() {
  const [config, setConfig] = useState<NavbarConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/navbar-config');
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
      const res = await fetch('/api/navbar-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (res.ok) {
        alert('Navbar konfiqurasiyası uğurla saxlanıldı!');
      } else {
        alert('Xəta baş verdi!');
      }
    } catch (error) {
      console.error('Failed to save config:', error);
      alert('Xəta baş verdi!');
    } finally {
      setSaving(false);
    }
  };

  const handleAddMenuItem = () => {
    if (!config) return;

    const newItem: MenuItem = {
      id: Date.now().toString(),
      label: { az: '', en: '', ru: '' },
      href: '/',
      order: config.menuItems.length + 1,
      enabled: true
    };

    setConfig({
      ...config,
      menuItems: [...config.menuItems, newItem]
    });
  };

  const handleDeleteMenuItem = (id: string) => {
    if (!config) return;
    if (!confirm('Bu menyu elementini silmək istədiyinizə əminsiniz?')) return;

    setConfig({
      ...config,
      menuItems: config.menuItems.filter(item => item.id !== id)
    });
  };

  const handleUpdateMenuItem = (id: string, updates: Partial<MenuItem>) => {
    if (!config) return;

    setConfig({
      ...config,
      menuItems: config.menuItems.map(item =>
        item.id === id ? { ...item, ...updates } : item
      )
    });
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (!config) return;

    const newItems = [...config.menuItems];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    [newItems[index], newItems[targetIndex]] = [newItems[targetIndex], newItems[index]];

    newItems.forEach((item, idx) => {
      item.order = idx + 1;
    });

    setConfig({ ...config, menuItems: newItems });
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
            Navbar İdarəetməsi
          </h1>
          <p className="text-gray-600 dark:text-gray-100">
            Navbar brend, menyu elementləri və CTA düyməsini idarə edin
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Brend Mətn
          </h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                Azərbaycanca
              </label>
              <input
                type="text"
                value={config.brand.az}
                onChange={(e) => setConfig({ ...config, brand: { ...config.brand, az: e.target.value } })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                English
              </label>
              <input
                type="text"
                value={config.brand.en}
                onChange={(e) => setConfig({ ...config, brand: { ...config.brand, en: e.target.value } })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                Русский
              </label>
              <input
                type="text"
                value={config.brand.ru}
                onChange={(e) => setConfig({ ...config, brand: { ...config.brand, ru: e.target.value } })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Menyu Elementləri
            </h2>
            <button
              onClick={handleAddMenuItem}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <FaPlus /> Əlavə et
            </button>
          </div>

          <div className="space-y-4">
            {config.menuItems.map((item, index) => (
              <div
                key={item.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex items-start gap-4">
                  <div className="flex flex-col gap-1 pt-2">
                    <button
                      onClick={() => moveItem(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-600 dark:text-gray-300 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Move up"
                    >
                      <FaGripVertical className="rotate-90 transform scale-x-[-1]" />
                    </button>
                    <button
                      onClick={() => moveItem(index, 'down')}
                      disabled={index === config.menuItems.length - 1}
                      className="p-1 text-gray-600 dark:text-gray-300 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Move down"
                    >
                      <FaGripVertical className="rotate-90" />
                    </button>
                  </div>

                  <div className="flex-1 grid grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        AZ
                      </label>
                      <input
                        type="text"
                        value={item.label.az}
                        onChange={(e) => handleUpdateMenuItem(item.id, {
                          label: { ...item.label, az: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        EN
                      </label>
                      <input
                        type="text"
                        value={item.label.en}
                        onChange={(e) => handleUpdateMenuItem(item.id, {
                          label: { ...item.label, en: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        RU
                      </label>
                      <input
                        type="text"
                        value={item.label.ru}
                        onChange={(e) => handleUpdateMenuItem(item.id, {
                          label: { ...item.label, ru: e.target.value }
                        })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        Link
                      </label>
                      <input
                        type="text"
                        value={item.href}
                        onChange={(e) => handleUpdateMenuItem(item.id, { href: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                        placeholder="/about"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-8">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(e) => handleUpdateMenuItem(item.id, { enabled: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-50">Aktiv</span>
                    </label>
                    <button
                      onClick={() => handleDeleteMenuItem(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      aria-label="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              CTA Düyməsi
            </h2>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={config.cta.enabled}
                onChange={(e) => setConfig({
                  ...config,
                  cta: { ...config.cta, enabled: e.target.checked }
                })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-50">Göstər</span>
            </label>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                Mətn (AZ)
              </label>
              <input
                type="text"
                value={config.cta.text.az}
                onChange={(e) => setConfig({
                  ...config,
                  cta: { ...config.cta, text: { ...config.cta.text, az: e.target.value } }
                })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                Mətn (EN)
              </label>
              <input
                type="text"
                value={config.cta.text.en}
                onChange={(e) => setConfig({
                  ...config,
                  cta: { ...config.cta, text: { ...config.cta.text, en: e.target.value } }
                })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                Mətn (RU)
              </label>
              <input
                type="text"
                value={config.cta.text.ru}
                onChange={(e) => setConfig({
                  ...config,
                  cta: { ...config.cta, text: { ...config.cta.text, ru: e.target.value } }
                })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                Link
              </label>
              <input
                type="text"
                value={config.cta.href}
                onChange={(e) => setConfig({
                  ...config,
                  cta: { ...config.cta, href: e.target.value }
                })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="/contact"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaSave /> {saving ? 'Saxlanılır...' : 'Saxla'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}

