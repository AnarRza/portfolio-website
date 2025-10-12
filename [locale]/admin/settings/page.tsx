'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import ColorPicker from '@/components/admin/ColorPicker';
import { FaSave, FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaPalette, FaImage } from 'react-icons/fa';

export default function AdminSettingsPage() {
  const [config, setConfig] = useState({
    general: {
      siteName: 'Portfolio',
      siteTitle: 'Professional Portfolio',
      logo: '/logo.png',
      favicon: '/favicon.ico',
    },
    colors: {
      primary: '#3B82F6',
      secondary: '#8B5CF6',
      accent: '#EC4899',
      background: '#FFFFFF',
      text: '#1F2937',
    },
    contact: {
      email: 'your@email.com',
      phone: '+994 XX XXX XX XX',
      location: 'Bakı, Azərbaycan',
    },
    social: {
      github: 'https://example.com',
      linkedin: 'https://example.com',
      twitter: 'https://example.com',
      instagram: 'https://example.com'
    },
    hero: {
      name: 'Sizin Adınız',
      title: 'Full-stack Developer',
      description: 'Müasir texnologiyalardan istifadə edərək gözəl və funksional veb tətbiqlər yaradıram.',
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/admin/config');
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
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        alert('Parametrlər uğurla yeniləndi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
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
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Site Settings
        </h1>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6">

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <FaImage /> Branding
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Site Name
                </label>
                <input
                  type="text"
                  value={config.general.siteName}
                  onChange={(e) => setConfig({
                    ...config,
                    general: { ...config.general, siteName: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Site Title
                </label>
                <input
                  type="text"
                  value={config.general.siteTitle}
                  onChange={(e) => setConfig({
                    ...config,
                    general: { ...config.general, siteTitle: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Logo URL
                </label>
                <input
                  type="text"
                  value={config.general.logo}
                  onChange={(e) => setConfig({
                    ...config,
                    general: { ...config.general, logo: e.target.value }
                  })}
                  placeholder="/logo.png"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Favicon URL
                </label>
                <input
                  type="text"
                  value={config.general.favicon}
                  onChange={(e) => setConfig({
                    ...config,
                    general: { ...config.general, favicon: e.target.value }
                  })}
                  placeholder="/favicon.ico"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <FaPalette /> Color Scheme
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-100 mb-6">
              Saytın rənglərini seçin. Dəyişikliklər real-time tətbiq olunacaq.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(config.colors).map(([key, value]) => (
                <ColorPicker
                  key={key}
                  label={key}
                  value={value}
                  onChange={(newValue) => setConfig({
                    ...config,
                    colors: { ...config.colors, [key]: newValue }
                  })}
                />
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
              Hero Section
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  value={config.hero.name}
                  onChange={(e) => setConfig({
                    ...config,
                    hero: { ...config.hero, name: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={config.hero.title}
                  onChange={(e) => setConfig({
                    ...config,
                    hero: { ...config.hero, title: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={config.hero.description}
                  onChange={(e) => setConfig({
                    ...config,
                    hero: { ...config.hero, description: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
              Contact Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={config.contact.email}
                  onChange={(e) => setConfig({
                    ...config,
                    contact: { ...config.contact, email: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Phone
                </label>
                <input
                  type="text"
                  value={config.contact.phone}
                  onChange={(e) => setConfig({
                    ...config,
                    contact: { ...config.contact, phone: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={config.contact.location}
                  onChange={(e) => setConfig({
                    ...config,
                    contact: { ...config.contact, location: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
              Social Media Links
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  <FaGithub className="inline mr-2" />
                  GitHub
                </label>
                <input
                  type="url"
                  value={config.social.github}
                  onChange={(e) => setConfig({
                    ...config,
                    social: { ...config.social, github: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  <FaLinkedin className="inline mr-2" />
                  LinkedIn
                </label>
                <input
                  type="url"
                  value={config.social.linkedin}
                  onChange={(e) => setConfig({
                    ...config,
                    social: { ...config.social, linkedin: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  <FaTwitter className="inline mr-2" />
                  Twitter
                </label>
                <input
                  type="url"
                  value={config.social.twitter}
                  onChange={(e) => setConfig({
                    ...config,
                    social: { ...config.social, twitter: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                  <FaInstagram className="inline mr-2" />
                  Instagram
                </label>
                <input
                  type="url"
                  value={config.social.instagram}
                  onChange={(e) => setConfig({
                    ...config,
                    social: { ...config.social, instagram: e.target.value }
                  })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <FaSave /> {saving ? 'Yadda saxlanılır...' : 'Bütün Dəyişiklikləri Yadda Saxla'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

