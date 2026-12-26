'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaPlus, FaTrash, FaArrowUp, FaArrowDown } from 'react-icons/fa';

interface LocalizedText {
  az: string;
  en: string;
  ru: string;
}

interface PricingFeature {
  text: LocalizedText;
  included: boolean;
}

interface PricingTier {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  monthlyPrice: number;
  features: PricingFeature[];
  isPopular?: boolean;
  ctaText: LocalizedText;
  ctaUrl: string;
}

interface PricingConfig {
  heading: LocalizedText;
  guarantee: LocalizedText;
  tiers: PricingTier[];
}

const defaultPricingConfig: PricingConfig = {
  heading: { az: "Qiymətləndirmə", en: "Pricing", ru: "Цены" },
  guarantee: { az: "100% zəmanət", en: "100% guarantee", ru: "100% гарантия" },
  tiers: []
};

export default function AdminPricingPage() {
  const [data, setData] = useState<PricingConfig>(defaultPricingConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/admin/pricing');
      if (res.ok) {
        const fetched = await res.json();
        setData({
          heading: fetched.heading || defaultPricingConfig.heading,
          guarantee: fetched.guarantee || defaultPricingConfig.guarantee,
          tiers: fetched.tiers || []
        });
      }
    } catch (error) {
      console.error('Failed to fetch pricing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        alert('Qiymətləndirmə məlumatları uğurla yeniləndi! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const updateLocalized = (
    field: 'heading' | 'guarantee',
    lang: keyof LocalizedText,
    value: string
  ) => {
    setData(prev => ({
      ...prev,
      [field]: { ...prev[field], [lang]: value }
    }));
  };

  const addTier = () => {
    setData(prev => ({
      ...prev,
      tiers: [
        ...prev.tiers,
        {
          id: `tier_${Date.now()}`,
          name: { az: 'Yeni Paket', en: 'New Plan', ru: 'Новый план' },
          description: { az: '', en: '', ru: '' },
          monthlyPrice: 0,
          isPopular: false,
          features: [],
          ctaText: { az: 'Seç', en: 'Select', ru: 'Выбрать' },
          ctaUrl: '/contact'
        }
      ]
    }));
  };

  const updateTier = (index: number, field: string, lang: string | null, value: any) => {
    setData(prev => {
      const newTiers = [...prev.tiers];
      if (lang) {
        (newTiers[index] as any)[field][lang] = value;
      } else {
        (newTiers[index] as any)[field] = value;
      }
      return { ...prev, tiers: newTiers };
    });
  };

  const removeTier = (index: number) => {
    setData(prev => ({
      ...prev,
      tiers: prev.tiers.filter((_, i) => i !== index)
    }));
  };

  const addFeature = (tierIndex: number) => {
    setData(prev => {
      const newTiers = [...prev.tiers];
      newTiers[tierIndex].features.push({
        text: { az: '', en: '', ru: '' },
        included: true
      });
      return { ...prev, tiers: newTiers };
    });
  };

  const updateFeature = (tierIndex: number, featureIndex: number, field: string, lang: string | null, value: any) => {
    setData(prev => {
      const newTiers = [...prev.tiers];
      if (lang) {
        (newTiers[tierIndex].features[featureIndex] as any)[field][lang] = value;
      } else {
        (newTiers[tierIndex].features[featureIndex] as any)[field] = value;
      }
      return { ...prev, tiers: newTiers };
    });
  };

  const removeFeature = (tierIndex: number, featureIndex: number) => {
    setData(prev => {
      const newTiers = [...prev.tiers];
      newTiers[tierIndex].features = newTiers[tierIndex].features.filter((_, i) => i !== featureIndex);
      return { ...prev, tiers: newTiers };
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64 text-lg">Yüklənir...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Qiymətləndirmə (Pricing)</h1>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <FaSave /> {saving ? 'Saxlanılır...' : 'Yadda Saxla'}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 space-y-4">
          <h2 className="text-xl font-bold border-b pb-2 mb-4">Ümumi Məlumatlar</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['az', 'en', 'ru'].map(lang => (
              <div key={`heading-${lang}`}>
                <label className="block text-sm font-medium mb-1">Başlıq {lang.toUpperCase()}</label>
                <input
                  type="text"
                  value={data.heading[lang as keyof LocalizedText] || ''}
                  onChange={e => updateLocalized('heading', lang as keyof LocalizedText, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['az', 'en', 'ru'].map(lang => (
              <div key={`guarantee-${lang}`}>
                <label className="block text-sm font-medium mb-1">Zəmanət Mətni {lang.toUpperCase()}</label>
                <input
                  type="text"
                  value={data.guarantee[lang as keyof LocalizedText] || ''}
                  onChange={e => updateLocalized('guarantee', lang as keyof LocalizedText, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <div className="flex justify-between items-center border-b pb-4 mb-6">
            <h2 className="text-xl font-bold">Paketlər</h2>
            <button onClick={addTier} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <FaPlus /> Paket Əlavə Et
            </button>
          </div>

          <div className="space-y-8">
            {data.tiers.map((tier, idx) => (
              <div key={idx} className="border border-blue-200 rounded-xl p-5 relative dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={() => removeTier(idx)} className="p-2 text-red-500 hover:text-red-700 bg-white dark:bg-gray-800 rounded shadow"><FaTrash /></button>
                </div>

                <div className="flex flex-wrap gap-6 mb-6">
                  <div className="flex items-center gap-2">
                    <label className="font-semibold">Aylıq Qiymət (€):</label>
                    <input
                      type="number"
                      value={tier.monthlyPrice}
                      onChange={e => updateTier(idx, 'monthlyPrice', null, parseFloat(e.target.value))}
                      className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={tier.isPopular} onChange={e => updateTier(idx, 'isPopular', null, e.target.checked)} className="rounded w-5 h-5" />
                    <label className="font-semibold text-blue-600 dark:text-blue-400">&quot;Populyar&quot; olaraq işarələ</label>
                  </div>
                  <div className="flex items-center gap-2 flex-grow max-w-sm">
                    <label className="font-semibold">Buton Linki (URL):</label>
                    <input
                      type="text"
                      value={tier.ctaUrl}
                      onChange={e => updateTier(idx, 'ctaUrl', null, e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4 border rounded p-4 dark:border-gray-700 bg-white dark:bg-gray-800">
                    <h3 className="font-bold border-b pb-2">Paket Adı</h3>
                    {['az', 'en', 'ru'].map(lang => (
                      <div key={`name-${idx}-${lang}`}>
                        <label className="text-xs font-medium">{lang.toUpperCase()}</label>
                        <input type="text" value={tier.name[lang as keyof LocalizedText] || ''} onChange={e => updateTier(idx, 'name', lang, e.target.value)} className="w-full px-2 py-1 rounded border dark:border-gray-600 dark:bg-gray-700" />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4 border rounded p-4 dark:border-gray-700 bg-white dark:bg-gray-800">
                    <h3 className="font-bold border-b pb-2">Buton Mətni</h3>
                    {['az', 'en', 'ru'].map(lang => (
                      <div key={`cta-${idx}-${lang}`}>
                        <label className="text-xs font-medium">{lang.toUpperCase()}</label>
                        <input type="text" value={tier.ctaText[lang as keyof LocalizedText] || ''} onChange={e => updateTier(idx, 'ctaText', lang, e.target.value)} className="w-full px-2 py-1 rounded border dark:border-gray-600 dark:bg-gray-700" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 border rounded p-4 dark:border-gray-700 bg-white dark:bg-gray-800 mb-6">
                  <h3 className="font-bold border-b pb-2">Qısa Təsvir</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {['az', 'en', 'ru'].map(lang => (
                      <div key={`desc-${idx}-${lang}`}>
                        <label className="text-xs font-medium">{lang.toUpperCase()}</label>
                        <textarea value={tier.description[lang as keyof LocalizedText] || ''} onChange={e => updateTier(idx, 'description', lang, e.target.value)} rows={2} className="w-full px-2 py-1 rounded border dark:border-gray-600 dark:bg-gray-700 resize-none" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 border rounded p-4 dark:border-gray-700 bg-white dark:bg-gray-800">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="font-bold">Xüsusiyyətlər (Features)</h3>
                    <button onClick={() => addFeature(idx)} className="text-sm px-3 py-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 rounded">
                      + Xüsusiyyət Əlavə Et
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {tier.features.map((feature, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-4 p-3 bg-gray-50 dark:bg-gray-900 rounded border dark:border-gray-700">
                        <div className="pt-1">
                          <input type="checkbox" checked={feature.included} onChange={e => updateFeature(idx, fIdx, 'included', null, e.target.checked)} className="w-5 h-5 rounded" title="Daxildir/Daxil deyil" />
                        </div>
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-2">
                          {['az', 'en', 'ru'].map(lang => (
                            <input key={`feat-${fIdx}-${lang}`} type="text" placeholder={`Mətn (${lang})`} value={feature.text[lang as keyof LocalizedText] || ''} onChange={e => updateFeature(idx, fIdx, 'text', lang, e.target.value)} className="w-full px-2 py-1 rounded border dark:border-gray-600 dark:bg-gray-800 text-sm" />
                          ))}
                        </div>
                        <button onClick={() => removeFeature(idx, fIdx)} className="p-1 text-red-500 hover:text-red-700 pt-1"><FaTrash /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {data.tiers.length === 0 && (
              <p className="text-gray-500 text-center py-4">Heç bir paket yoxdur.</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
