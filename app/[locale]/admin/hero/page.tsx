'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { ImageUploadModal } from '@/components/admin/shared/ImageUploadModal';
import { FaSave, FaPlus, FaTrash, FaEdit, FaImage, FaPalette, FaEye, FaEyeSlash } from 'react-icons/fa';

function normalizeHeroData(data: any): any {
  const profile = data?.profile ?? {};
  return {
    ...data,
    profile: {
      ...profile,
      proBadge: {
        enabled: false,
        text: '',
        ...profile.proBadge,
      },
      availableBadge: {
        enabled: false,
        ...profile.availableBadge,
        text: {
          az: '',
          en: '',
          ru: '',
          ...profile.availableBadge?.text,
        },
      },
    },
  };
}

export default function AdminHeroPage() {
  const [heroData, setHeroData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [avatarLibraryOpen, setAvatarLibraryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    fetchHeroData();
  }, []);

  const fetchHeroData = async () => {
    try {
      const res = await fetch('/api/admin/hero');
      if (res.ok) {
        const data = await res.json();
        setHeroData(normalizeHeroData(data));
      }
    } catch (error) {
      console.error('Failed to fetch hero data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!heroData) return;
    
    setSaving(true);
    try {
      const res = await fetch('/api/admin/hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(heroData),
      });

      if (res.ok) {
        alert('Hero məlumatları uğurla yadda saxlanıldı! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const updateNestedData = (section: string, field: string, value: any) => {
    if (!heroData) return;
    
    setHeroData({
      ...heroData,
      [section]: {
        ...heroData[section as keyof typeof heroData],
        [field]: value
      }
    });
  };

  const updateArrayItem = (section: string, index: number, field: string, value: any) => {
    if (!heroData) return;
    
    const sectionData = heroData[section as keyof typeof heroData] as any;
    const updatedArray = [...sectionData];
    updatedArray[index] = { ...updatedArray[index], [field]: value };
    
    setHeroData({
      ...heroData,
      [section]: updatedArray
    });
  };

  const addArrayItem = (section: string, newItem: any) => {
    if (!heroData) return;
    
    const sectionData = heroData[section as keyof typeof heroData] as any;
    const updatedArray = [...sectionData, newItem];
    
    setHeroData({
      ...heroData,
      [section]: updatedArray
    });
  };

  const removeArrayItem = (section: string, index: number) => {
    if (!heroData) return;
    
    const sectionData = heroData[section as keyof typeof heroData] as any;
    const updatedArray = sectionData.filter((_: any, i: number) => i !== index);
    
    setHeroData({
      ...heroData,
      [section]: updatedArray
    });
  };

  const avatarPreviewUrl =
    (typeof heroData?.profile?.avatar === 'string' && heroData.profile.avatar) ||
    (typeof heroData?.profile?.image === 'string' && heroData.profile.image) ||
    '';

  const setProfileAvatarFields = (url: string) => {
    if (!heroData) return;
    setHeroData({
      ...heroData,
      profile: {
        ...heroData.profile,
        avatar: url,
        image: url,
      },
    });
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !heroData) return;
    setUploadError(null);
    setUploadBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'ABOUT');
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: fd,
        credentials: 'include',
      });
      const data = await res.json() as {
        data?: { publicUrl?: string };
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(
          typeof data.message === 'string'
            ? data.message
            : typeof data.error === 'string'
              ? data.error
              : 'Upload failed',
        );
      }
      const url = data.data?.publicUrl;
      if (typeof url !== 'string' || !url) {
        throw new Error('Server did not return image URL');
      }
      setProfileAvatarFields(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Yükləmə xətası');
    } finally {
      setUploadBusy(false);
      e.target.value = '';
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

  if (!heroData) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <div className="text-red-500 text-lg">Hero məlumatları yüklənə bilmədi</div>
        </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: 'profile', label: 'Badge & profil', icon: FaImage },
    { id: 'content', label: 'Məzmun', icon: FaEdit },
    { id: 'social', label: 'Sosial Media', icon: FaEdit },
    { id: 'stats', label: 'Statistikalar', icon: FaEdit },
    { id: 'appearance', label: 'Görünüş', icon: FaPalette },
    { id: 'elements', label: 'Element Pozisiyaları', icon: FaPalette }
  ];

  return (
    <AdminLayout>
      <ImageUploadModal
        open={avatarLibraryOpen}
        onClose={() => setAvatarLibraryOpen(false)}
        folder="ABOUT"
        title="Profil şəkli — kitabxana"
        onSelect={(url) => {
          setProfileAvatarFields(url);
          setAvatarLibraryOpen(false);
        }}
      />
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Hero İdarəetməsi
          </h1>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <FaSave /> {saving ? 'Yadda saxlanılır...' : 'Yadda Saxla'}
          </button>
        </div>

        <div className="flex justify-end">
          <a
            href="/az"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary flex items-center gap-2"
          >
            <FaEye /> Önizləmə
          </a>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-600 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-white">
            Profil şəkli
          </h2>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
            Şəkil seçin — serverə yüklənəcək (<code className="rounded bg-gray-100 px-1 dark:bg-gray-700">POST /api/admin/media</code>
            ). URL <code className="rounded bg-gray-100 px-1 dark:bg-gray-700">hero.profile.avatar</code> sahəsinə yazılır.
            Dəyişiklikləri tətbiq etmək üçün aşağıdan &quot;Yadda Saxla&quot; basın (
            <code className="rounded bg-gray-100 px-1 dark:bg-gray-700">PUT /api/admin/hero</code>
            ).
          </p>
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <div className="flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-600 dark:bg-gray-900">
              {avatarPreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreviewUrl}
                  alt="Hero profil önizləməsi"
                  className="h-48 w-40 object-cover"
                />
              ) : (
                <div className="flex h-48 w-40 items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                  Şəkil yoxdur
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml"
                    className="hidden"
                    disabled={uploadBusy}
                    onChange={handleAvatarUpload}
                  />
                  {uploadBusy ? 'Yüklənir...' : 'Şəkil yüklə'}
                </label>
                <button
                  type="button"
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                  onClick={() => setAvatarLibraryOpen(true)}
                >
                  Kitabxana
                </button>
              </div>
              {uploadError ? (
                <p className="text-sm text-red-600 dark:text-red-400">{uploadError}</p>
              ) : null}
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Maks. 10MB (şəkil). Yükləndikdən sonra &quot;Yadda Saxla&quot; ilə verilənlər bazasına yazın.
              </p>
            </div>
          </div>
        </div>

        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-700 dark:text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Profil Şəkli</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Şəkil URL (avatar)</label>
                  <input
                    type="text"
                    value={heroData.profile.avatar ?? heroData.profile.image ?? ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      setHeroData({
                        ...heroData,
                        profile: {
                          ...heroData.profile,
                          avatar: v,
                          image: v,
                        },
                      });
                    }}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Alt Text</label>
                  <input
                    type="text"
                    value={heroData.profile.alt}
                    onChange={(e) => updateNestedData('profile', 'alt', e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Pro Badge</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={heroData.profile.proBadge.enabled}
                      onChange={(e) => updateNestedData('profile', 'proBadge', { ...heroData.profile.proBadge, enabled: e.target.checked })}
                      className="rounded"
                    />
                    <label>Pro Badge göstər</label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Badge Mətni</label>
                    <input
                      type="text"
                      value={heroData.profile.proBadge.text}
                      onChange={(e) => updateNestedData('profile', 'proBadge', { ...heroData.profile.proBadge, text: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Available Badge</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={heroData.profile.availableBadge.enabled}
                      onChange={(e) => updateNestedData('profile', 'availableBadge', { ...heroData.profile.availableBadge, enabled: e.target.checked })}
                      className="rounded"
                    />
                    <label>Available Badge göstər</label>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Mətn (Azərbaycan)</label>
                    <input
                      type="text"
                      value={heroData.profile.availableBadge.text.az}
                      onChange={(e) => updateNestedData('profile', 'availableBadge', { ...heroData.profile.availableBadge, text: { ...heroData.profile.availableBadge.text, az: e.target.value } })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Mətn (İngiliscə)</label>
                    <input
                      type="text"
                      value={heroData.profile.availableBadge.text.en}
                      onChange={(e) => updateNestedData('profile', 'availableBadge', { ...heroData.profile.availableBadge, text: { ...heroData.profile.availableBadge.text, en: e.target.value } })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Mətn (Rusca)</label>
                    <input
                      type="text"
                      value={heroData.profile.availableBadge.text.ru}
                      onChange={(e) => updateNestedData('profile', 'availableBadge', { ...heroData.profile.availableBadge, text: { ...heroData.profile.availableBadge.text, ru: e.target.value } })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Məzmun</h2>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Başlıq</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Başlıq (Azərbaycan)</label>
                    <input
                      type="text"
                      value={heroData.content.title.az}
                      onChange={(e) => updateNestedData('content', 'title', { ...heroData.content.title, az: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Başlıq (İngiliscə)</label>
                    <input
                      type="text"
                      value={heroData.content.title.en}
                      onChange={(e) => updateNestedData('content', 'title', { ...heroData.content.title, en: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Başlıq (Rusca)</label>
                    <input
                      type="text"
                      value={heroData.content.title.ru}
                      onChange={(e) => updateNestedData('content', 'title', { ...heroData.content.title, ru: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Alt Başlıq</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Alt Başlıq (Azərbaycan)</label>
                    <input
                      type="text"
                      value={heroData.content.subtitle.az}
                      onChange={(e) => updateNestedData('content', 'subtitle', { ...heroData.content.subtitle, az: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Alt Başlıq (İngiliscə)</label>
                    <input
                      type="text"
                      value={heroData.content.subtitle.en}
                      onChange={(e) => updateNestedData('content', 'subtitle', { ...heroData.content.subtitle, en: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Alt Başlıq (Rusca)</label>
                    <input
                      type="text"
                      value={heroData.content.subtitle.ru}
                      onChange={(e) => updateNestedData('content', 'subtitle', { ...heroData.content.subtitle, ru: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Vurğulanan Hissə</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Vurğulanan (Azərbaycan)</label>
                    <input
                      type="text"
                      value={heroData.content.highlight.az}
                      onChange={(e) => updateNestedData('content', 'highlight', { ...heroData.content.highlight, az: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Vurğulanan (İngiliscə)</label>
                    <input
                      type="text"
                      value={heroData.content.highlight.en}
                      onChange={(e) => updateNestedData('content', 'highlight', { ...heroData.content.highlight, en: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Vurğulanan (Rusca)</label>
                    <input
                      type="text"
                      value={heroData.content.highlight.ru}
                      onChange={(e) => updateNestedData('content', 'highlight', { ...heroData.content.highlight, ru: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Təsvir</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Təsvir (Azərbaycan)</label>
                    <textarea
                      rows={4}
                      value={heroData.content.description.az}
                      onChange={(e) => updateNestedData('content', 'description', { ...heroData.content.description, az: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Təsvir (İngiliscə)</label>
                    <textarea
                      rows={4}
                      value={heroData.content.description.en}
                      onChange={(e) => updateNestedData('content', 'description', { ...heroData.content.description, en: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Təsvir (Rusca)</label>
                    <textarea
                      rows={4}
                      value={heroData.content.description.ru}
                      onChange={(e) => updateNestedData('content', 'description', { ...heroData.content.description, ru: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Düymələr</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Əsas Düymə</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Mətn (Azərbaycan)</label>
                        <input
                          type="text"
                          value={heroData.content.buttons.primary.text.az}
                          onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, primary: { ...heroData.content.buttons.primary, text: { ...heroData.content.buttons.primary.text, az: e.target.value } } })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Mətn (İngiliscə)</label>
                        <input
                          type="text"
                          value={heroData.content.buttons.primary.text.en}
                          onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, primary: { ...heroData.content.buttons.primary, text: { ...heroData.content.buttons.primary.text, en: e.target.value } } })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Mətn (Rusca)</label>
                        <input
                          type="text"
                          value={heroData.content.buttons.primary.text.ru}
                          onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, primary: { ...heroData.content.buttons.primary, text: { ...heroData.content.buttons.primary.text, ru: e.target.value } } })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">URL</label>
                      <input
                        type="text"
                        value={heroData.content.buttons.primary.url}
                        onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, primary: { ...heroData.content.buttons.primary, url: e.target.value } })}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium">İkincil Düymə</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Mətn (Azərbaycan)</label>
                        <input
                          type="text"
                          value={heroData.content.buttons.secondary.text.az}
                          onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, secondary: { ...heroData.content.buttons.secondary, text: { ...heroData.content.buttons.secondary.text, az: e.target.value } } })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Mətn (İngiliscə)</label>
                        <input
                          type="text"
                          value={heroData.content.buttons.secondary.text.en}
                          onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, secondary: { ...heroData.content.buttons.secondary, text: { ...heroData.content.buttons.secondary.text, en: e.target.value } } })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Mətn (Rusca)</label>
                        <input
                          type="text"
                          value={heroData.content.buttons.secondary.text.ru}
                          onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, secondary: { ...heroData.content.buttons.secondary, text: { ...heroData.content.buttons.secondary.text, ru: e.target.value } } })}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">URL</label>
                      <input
                        type="text"
                        value={heroData.content.buttons.secondary.url}
                        onChange={(e) => updateNestedData('content', 'buttons', { ...heroData.content.buttons, secondary: { ...heroData.content.buttons.secondary, url: e.target.value } })}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Sosial Media</h2>
                <button
                  onClick={() => addArrayItem('socialMedia', {
                    id: Date.now(),
                    platform: '',
                    icon: '',
                    iconType: 'text',
                    iconUrl: '',
                    url: '',
                    enabled: true,
                    order: heroData.socialMedia.length + 1
                  })}
                  className="btn-primary flex items-center gap-2"
                >
                  <FaPlus /> Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {heroData.socialMedia.map((social: any, index: number) => (
                  <div key={social.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-semibold">Sosial Media #{index + 1}</h3>
                      <button
                        onClick={() => removeArrayItem('socialMedia', index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Platforma</label>
                        <input
                          type="text"
                          value={social.platform}
                          onChange={(e) => updateArrayItem('socialMedia', index, 'platform', e.target.value)}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="Facebook"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">URL</label>
                        <input
                          type="url"
                          value={social.url}
                          onChange={(e) => updateArrayItem('socialMedia', index, 'url', e.target.value)}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">İkon Tipi</label>
                        <select
                          value={social.iconType || 'text'}
                          onChange={(e) => updateArrayItem('socialMedia', index, 'iconType', e.target.value)}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="text">Mətn İkonu</option>
                          <option value="image">Şəkil İkonu</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          {social.iconType === 'image' ? 'Şəkil URL' : 'İkon Mətni'}
                        </label>
                        <input
                          type={social.iconType === 'image' ? 'url' : 'text'}
                          value={social.iconType === 'image' ? social.iconUrl : social.icon}
                          onChange={(e) => {
                            if (social.iconType === 'image') {
                              updateArrayItem('socialMedia', index, 'iconUrl', e.target.value);
                            } else {
                              updateArrayItem('socialMedia', index, 'icon', e.target.value);
                            }
                          }}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder={social.iconType === 'image' ? 'https://example.com' : 'FaIcon'}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={social.enabled}
                          onChange={(e) => updateArrayItem('socialMedia', index, 'enabled', e.target.checked)}
                          className="rounded"
                        />
                        <label>Aktivdir</label>
                      </div>
                    </div>

                    {social.iconType === 'image' && social.iconUrl && (
                      <div className="mt-4">
                        <label className="block text-sm font-medium mb-2">Önizləmə</label>
                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <img 
                            src={social.iconUrl} 
                            alt={social.platform}
                            className="w-6 h-6 rounded-full object-cover"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Statistikalar</h2>
                <button
                  onClick={() => addArrayItem('content', {
                    id: Date.now(),
                    number: '',
                    label: { az: '', en: '', ru: '' },
                    enabled: true,
                    order: heroData.content.stats.length + 1
                  })}
                  className="btn-primary flex items-center gap-2"
                >
                  <FaPlus /> Əlavə Et
                </button>
              </div>

              <div className="space-y-4">
                {heroData.content.stats.map((stat: any, index: number) => (
                  <div key={stat.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-semibold">Statistika #{index + 1}</h3>
                      <button
                        onClick={() => removeArrayItem('content', index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Nömrə</label>
                        <input
                          type="text"
                          value={stat.number}
                          onChange={(e) => updateArrayItem('content', index, 'number', e.target.value)}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="12+"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Etiket (Azərbaycan)</label>
                        <input
                          type="text"
                          value={stat.label.az}
                          onChange={(e) => updateArrayItem('content', index, 'label', { ...stat.label, az: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="İllik Təcrübə"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Etiket (İngiliscə)</label>
                        <input
                          type="text"
                          value={stat.label.en}
                          onChange={(e) => updateArrayItem('content', index, 'label', { ...stat.label, en: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="Years Experience"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Etiket (Rusca)</label>
                        <input
                          type="text"
                          value={stat.label.ru}
                          onChange={(e) => updateArrayItem('content', index, 'label', { ...stat.label, ru: e.target.value })}
                          className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="Лет Опыта"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={stat.enabled}
                          onChange={(e) => updateArrayItem('content', index, 'enabled', e.target.checked)}
                          className="rounded"
                        />
                        <label>Aktivdir</label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'elements' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Element Pozisiyaları və Ölçüləri</h2>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Pro Badge</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Pozisiya</label>
                    <select
                      value={heroData.appearance.elements?.proBadge?.position || 'top-left'}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        proBadge: { 
                          ...heroData.appearance.elements?.proBadge, 
                          position: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="top-left">Üst Sol</option>
                      <option value="top-right">Üst Sağ</option>
                      <option value="bottom-left">Alt Sol</option>
                      <option value="bottom-right">Alt Sağ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ölçü</label>
                    <select
                      value={heroData.appearance.elements?.proBadge?.size || 'medium'}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        proBadge: { 
                          ...heroData.appearance.elements?.proBadge, 
                          size: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="small">Kiçik</option>
                      <option value="medium">Orta</option>
                      <option value="large">Böyük</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">X Offset (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.proBadge?.offset?.x || 24}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        proBadge: { 
                          ...heroData.appearance.elements?.proBadge, 
                          offset: { 
                            ...heroData.appearance.elements?.proBadge?.offset, 
                            x: parseInt(e.target.value) 
                          } 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Y Offset (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.proBadge?.offset?.y || 24}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        proBadge: { 
                          ...heroData.appearance.elements?.proBadge, 
                          offset: { 
                            ...heroData.appearance.elements?.proBadge?.offset, 
                            y: parseInt(e.target.value) 
                          } 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Available Badge</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Pozisiya</label>
                    <select
                      value={heroData.appearance.elements?.availableBadge?.position || 'top-right'}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        availableBadge: { 
                          ...heroData.appearance.elements?.availableBadge, 
                          position: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="top-left">Üst Sol</option>
                      <option value="top-right">Üst Sağ</option>
                      <option value="bottom-left">Alt Sol</option>
                      <option value="bottom-right">Alt Sağ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ölçü</label>
                    <select
                      value={heroData.appearance.elements?.availableBadge?.size || 'medium'}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        availableBadge: { 
                          ...heroData.appearance.elements?.availableBadge, 
                          size: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="small">Kiçik</option>
                      <option value="medium">Orta</option>
                      <option value="large">Böyük</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">X Offset (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.availableBadge?.offset?.x || 24}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        availableBadge: { 
                          ...heroData.appearance.elements?.availableBadge, 
                          offset: { 
                            ...heroData.appearance.elements?.availableBadge?.offset, 
                            x: parseInt(e.target.value) 
                          } 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Y Offset (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.availableBadge?.offset?.y || 24}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        availableBadge: { 
                          ...heroData.appearance.elements?.availableBadge, 
                          offset: { 
                            ...heroData.appearance.elements?.availableBadge?.offset, 
                            y: parseInt(e.target.value) 
                          } 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Sosial İkonlar</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Pozisiya</label>
                    <select
                      value={heroData.appearance.elements?.socialIcons?.position || 'bottom-left'}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        socialIcons: { 
                          ...heroData.appearance.elements?.socialIcons, 
                          position: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="top-left">Üst Sol</option>
                      <option value="top-right">Üst Sağ</option>
                      <option value="bottom-left">Alt Sol</option>
                      <option value="bottom-right">Alt Sağ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Ölçü</label>
                    <select
                      value={heroData.appearance.elements?.socialIcons?.size || 'medium'}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        socialIcons: { 
                          ...heroData.appearance.elements?.socialIcons, 
                          size: e.target.value 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="small">Kiçik</option>
                      <option value="medium">Orta</option>
                      <option value="large">Böyük</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">X Offset (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.socialIcons?.offset?.x || 24}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        socialIcons: { 
                          ...heroData.appearance.elements?.socialIcons, 
                          offset: { 
                            ...heroData.appearance.elements?.socialIcons?.offset, 
                            x: parseInt(e.target.value) 
                          } 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Y Offset (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.socialIcons?.offset?.y || 24}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        socialIcons: { 
                          ...heroData.appearance.elements?.socialIcons, 
                          offset: { 
                            ...heroData.appearance.elements?.socialIcons?.offset, 
                            y: parseInt(e.target.value) 
                          } 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">İkonlar Arası Məsafə (px)</label>
                    <input
                      type="number"
                      value={heroData.appearance.elements?.socialIcons?.spacing || 12}
                      onChange={(e) => updateNestedData('appearance', 'elements', { 
                        ...heroData.appearance.elements, 
                        socialIcons: { 
                          ...heroData.appearance.elements?.socialIcons, 
                          spacing: parseInt(e.target.value) 
                        } 
                      })}
                      className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
