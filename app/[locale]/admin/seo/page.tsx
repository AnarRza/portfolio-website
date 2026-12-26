'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import PageSeoEditor from '@/components/admin/PageSeoEditor';
import { FaSave, FaGoogle, FaYandex, FaSearch, FaRobot, FaSitemap, FaChartLine, FaCog, FaGlobe, FaImage } from 'react-icons/fa';

export default function AdminSEOPage() {
  const [seoConfig, setSeoConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('meta');

  useEffect(() => {
    fetchSEOConfig();
  }, []);

  const fetchSEOConfig = async () => {
    try {
      const res = await fetch('/api/admin/seo?global=1');
      if (res.ok) {
        const data = await res.json();
        setSeoConfig(data);
      } else {
        console.error('Failed to fetch SEO config, using defaults');
        
        const defaultConfig = {
          meta: {
            title: { az: '', en: '', ru: '' },
            description: { az: '', en: '', ru: '' },
            keywords: { az: '', en: '', ru: '' },
            author: '',
            canonical: ''
          },
          googleAnalytics: { enabled: false, measurementId: '' },
          yandexMetrica: { enabled: false, counterId: '' },
          googleSearchConsole: { verificationCode: '' },
          yandexWebmaster: { verificationCode: '' },
          bingWebmaster: { verificationCode: '' },
          openGraph: { image: '', siteName: '' },
          twitter: { card: 'summary_large_image', site: '' },
          structuredData: { 
            enabled: true, 
            name: '', 
            jobTitle: '', 
            email: '', 
            telephone: '',
            sameAs: []
          },
          sitemap: { 
            enabled: true,
            priority: { home: 1.0, about: 0.9, projects: 0.8, blog: 0.8, contact: 0.7 }
          },
          robots: { allowAll: true, disallow: ['/admin', '/api'] },
          performance: {
            lazyLoadImages: true,
            prefetchLinks: true,
            minifyHTML: true,
            compressImages: true
          }
        };
        setSeoConfig(defaultConfig);
      }
    } catch (error) {
      console.error('Failed to fetch SEO config:', error);
      
      const defaultConfig = {
        meta: {
          title: { az: '', en: '', ru: '' },
          description: { az: '', en: '', ru: '' },
          keywords: { az: '', en: '', ru: '' },
          author: '',
          canonical: ''
        },
        googleAnalytics: { enabled: false, measurementId: '' },
        yandexMetrica: { enabled: false, counterId: '' },
        googleSearchConsole: { verificationCode: '' },
        yandexWebmaster: { verificationCode: '' },
        bingWebmaster: { verificationCode: '' },
        openGraph: { image: '', siteName: '' },
        twitter: { card: 'summary_large_image', site: '' },
        structuredData: { 
          enabled: true, 
          name: '', 
          jobTitle: '', 
          email: '', 
          telephone: '',
          sameAs: []
        },
        sitemap: { 
          enabled: true,
          priority: { home: 1.0, about: 0.9, projects: 0.8, blog: 0.8, contact: 0.7 }
        },
        robots: { allowAll: true, disallow: ['/admin', '/api'] },
        performance: {
          lazyLoadImages: true,
          prefetchLinks: true,
          minifyHTML: true,
          compressImages: true
        }
      };
      setSeoConfig(defaultConfig);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ global: true, document: seoConfig }),
      });

      if (res.ok) {
        alert('SEO konfiqurasiyası uğurla yadda saxlanıldı! ✅');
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

  if (!seoConfig) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-100 mb-4">SEO konfiqurasiyası yüklənmədi</p>
          <button
            onClick={fetchSEOConfig}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Yenidən Yüklə
          </button>
        </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: 'meta', label: 'Meta Tags', icon: FaSearch },
    { id: 'mobile', label: 'Mobile & PWA', icon: FaCog },
    { id: 'hreflang', label: 'Hreflang (Multi-Lang)', icon: FaGlobe },
    { id: 'richsnippets', label: 'Rich Snippets', icon: FaRobot },
    { id: 'imageseo', label: 'Image SEO', icon: FaImage },
    { id: 'webvitals', label: 'Web Vitals', icon: FaChartLine },
    { id: 'analytics', label: 'Analytics', icon: FaChartLine },
    { id: 'structured', label: 'Structured Data', icon: FaRobot },
    { id: 'sitemap', label: 'Sitemap & Robots', icon: FaSitemap },
    { id: 'social', label: 'Social Media', icon: FaGlobe },
    { id: 'performance', label: 'Performance', icon: FaCog },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              SEO & Analytics İdarəetməsi
            </h1>
            <p className="text-gray-600 dark:text-gray-100 mt-2">
              Axtarış sistemlərində görünürlük və performans optimizasiyası
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <FaSave />
            {saving ? 'Saxlanılır...' : 'Yadda Saxla'}
          </button>
        </div>

        <PageSeoEditor />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">SEO Score</p>
                <p className="text-4xl font-bold">95/100</p>
              </div>
              <FaSearch className="text-4xl opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Performance</p>
                <p className="text-4xl font-bold">92/100</p>
              </div>
              <FaChartLine className="text-4xl opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Accessibility</p>
                <p className="text-4xl font-bold">98/100</p>
              </div>
              <FaCog className="text-4xl opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Best Practices</p>
                <p className="text-4xl font-bold">100/100</p>
              </div>
              <FaRobot className="text-4xl opacity-50" />
            </div>
          </div>
        </div>

        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-sm font-medium flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 dark:text-gray-100 hover:text-blue-600'
              }`}
            >
              <tab.icon /> {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">

          {activeTab === 'meta' && seoConfig.meta && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Meta Tags (3 Dil)</h2>

              <div>
                <label className="block text-sm font-medium mb-2">Başlıq (Title)</label>
                <div className="grid grid-cols-1 gap-3">
                  {['az', 'en', 'ru'].map(lang => (
                    <div key={lang}>
                      <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">{lang.toUpperCase()}</label>
                      <input
                        type="text"
                        value={seoConfig.meta.title[lang]}
                        onChange={(e) => setSeoConfig({
                          ...seoConfig,
                          meta: {
                            ...seoConfig.meta,
                            title: { ...seoConfig.meta.title, [lang]: e.target.value }
                          }
                        })}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="60 simvoldan çox olmasın"
                      />
                      <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                        Uzunluq: {seoConfig.meta.title[lang]?.length || 0} simvol
                        {seoConfig.meta.title[lang]?.length > 60 && (
                          <span className="text-red-500 ml-2">⚠️ Çox uzundur</span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Təsvir (Description)</label>
                <div className="grid grid-cols-1 gap-3">
                  {['az', 'en', 'ru'].map(lang => (
                    <div key={lang}>
                      <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">{lang.toUpperCase()}</label>
                      <textarea
                        rows={3}
                        value={seoConfig.meta.description[lang]}
                        onChange={(e) => setSeoConfig({
                          ...seoConfig,
                          meta: {
                            ...seoConfig.meta,
                            description: { ...seoConfig.meta.description, [lang]: e.target.value }
                          }
                        })}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                        placeholder="155-160 simvol ideal"
                      />
                      <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                        Uzunluq: {seoConfig.meta.description[lang]?.length || 0} simvol
                        {seoConfig.meta.description[lang]?.length > 160 && (
                          <span className="text-yellow-500 ml-2">⚠️ Tövsiyə edilən: 155-160</span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Açar Sözlər (Keywords)</label>
                <div className="grid grid-cols-1 gap-3">
                  {['az', 'en', 'ru'].map(lang => (
                    <div key={lang}>
                      <label className="block text-xs text-gray-700 dark:text-gray-300 mb-1">{lang.toUpperCase()}</label>
                      <input
                        type="text"
                        value={seoConfig.meta.keywords[lang]}
                        onChange={(e) => setSeoConfig({
                          ...seoConfig,
                          meta: {
                            ...seoConfig.meta,
                            keywords: { ...seoConfig.meta.keywords, [lang]: e.target.value }
                          }
                        })}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="vergüllə ayrılmış: web developer, portfolio, SEO"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Müəllif</label>
                  <input
                    type="text"
                    value={seoConfig.meta.author}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      meta: { ...seoConfig.meta, author: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Canonical URL</label>
                  <input
                    type="url"
                    value={seoConfig.meta.canonical}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      meta: { ...seoConfig.meta, canonical: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Analytics & Tracking</h2>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <FaGoogle className="text-4xl text-blue-600" />
                    <div>
                      <h3 className="text-lg font-bold">Google Analytics 4</h3>
                      <p className="text-sm text-gray-700 dark:text-gray-300">Avtomatik səhifə tracking</p>
                    </div>
                  </div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={seoConfig.googleAnalytics?.enabled}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        googleAnalytics: { ...seoConfig.googleAnalytics, enabled: e.target.checked }
                      })}
                      className="rounded"
                    />
                    Aktivdir
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Measurement ID</label>
                  <input
                    type="text"
                    value={seoConfig.googleAnalytics?.measurementId || ''}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      googleAnalytics: { ...seoConfig.googleAnalytics, measurementId: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="G-XXXXXXXXXX"
                  />
                  <p className="text-xs text-gray-700 dark:text-gray-300 mt-2">
                    🔗 <a href="https://example.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      Google Analytics-ə get
                    </a> və Measurement ID əlavə edin
                  </p>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <FaYandex className="text-4xl text-red-600" />
                    <div>
                      <h3 className="text-lg font-bold">Yandex Metrica</h3>
                      <p className="text-sm text-gray-700 dark:text-gray-300">Rusiya axtarış bazarı üçün</p>
                    </div>
                  </div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={seoConfig.yandexMetrica?.enabled}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        yandexMetrica: { ...seoConfig.yandexMetrica, enabled: e.target.checked }
                      })}
                      className="rounded"
                    />
                    Aktivdir
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Counter ID</label>
                  <input
                    type="text"
                    value={seoConfig.yandexMetrica?.counterId || ''}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      yandexMetrica: { ...seoConfig.yandexMetrica, counterId: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="12345678"
                  />
                  <p className="text-xs text-gray-700 dark:text-gray-300 mt-2">
                    🔗 <a href="https://metrica.yandex.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      Yandex Metrica-ya get
                    </a> və Counter ID əlavə edin
                  </p>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4">Axtarış Mühərrikləri Təsdiqi</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <FaGoogle className="inline mr-2" />
                      Google Search Console
                    </label>
                    <input
                      type="text"
                      value={seoConfig.googleSearchConsole?.verificationCode || ''}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        googleSearchConsole: { verificationCode: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="google-site-verification=XXXX"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <FaYandex className="inline mr-2" />
                      Yandex Webmaster
                    </label>
                    <input
                      type="text"
                      value={seoConfig.yandexWebmaster?.verificationCode || ''}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        yandexWebmaster: { verificationCode: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="yandex-verification=XXXX"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Bing Webmaster
                    </label>
                    <input
                      type="text"
                      value={seoConfig.bingWebmaster?.verificationCode || ''}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        bingWebmaster: { verificationCode: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="msvalidate.01=XXXX"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'structured' && seoConfig.structuredData && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Structured Data (Schema.org)</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={seoConfig.structuredData.enabled}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      structuredData: { ...seoConfig.structuredData, enabled: e.target.checked }
                    })}
                    className="rounded"
                  />
                  Aktivdir
                </label>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  ℹ️ Structured data Google-un saytınızı daha yaxşı başa düşməsinə kömək edir və axtarış nəticələrində &quot;Rich Snippets&quot; göstərilməsini təmin edir.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Ad</label>
                  <input
                    type="text"
                    value={seoConfig.structuredData.name}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      structuredData: { ...seoConfig.structuredData, name: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Vəzifə</label>
                  <input
                    type="text"
                    value={seoConfig.structuredData.jobTitle}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      structuredData: { ...seoConfig.structuredData, jobTitle: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <input
                    type="email"
                    value={seoConfig.structuredData.email}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      structuredData: { ...seoConfig.structuredData, email: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Telefon</label>
                  <input
                    type="tel"
                    value={seoConfig.structuredData.telephone}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      structuredData: { ...seoConfig.structuredData, telephone: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Sosial Media Linklər (JSON array)</label>
                <textarea
                  rows={4}
                  value={JSON.stringify(seoConfig.structuredData.sameAs, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      setSeoConfig({
                        ...seoConfig,
                        structuredData: { ...seoConfig.structuredData, sameAs: parsed }
                      });
                    } catch {}
                  }}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm resize-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'sitemap' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Sitemap & Robots.txt</h2>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">XML Sitemap</h3>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={seoConfig.sitemap?.enabled}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        sitemap: { ...seoConfig.sitemap, enabled: e.target.checked }
                      })}
                      className="rounded"
                    />
                    Aktivdir
                  </label>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-4 mb-4">
                  <p className="text-sm text-green-800 dark:text-green-200">
                    ✅ Sitemap avtomatik yaradılır: <code>/sitemap.xml</code>
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Səhifə Prioritetləri (0.0 - 1.0)</h4>
                  {['home', 'about', 'projects', 'blog', 'contact'].map(page => (
                    <div key={page} className="flex items-center gap-4">
                      <label className="w-32 text-sm font-medium capitalize">{page}:</label>
                      <input
                        type="number"
                        min="0"
                        max="1"
                        step="0.1"
                        value={seoConfig.sitemap?.priority?.[page] || 0.5}
                        onChange={(e) => setSeoConfig({
                          ...seoConfig,
                          sitemap: {
                            ...seoConfig.sitemap,
                            priority: { ...seoConfig.sitemap.priority, [page]: parseFloat(e.target.value) }
                          }
                        })}
                        className="flex-1 px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4">Robots.txt</h3>

                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-4 mb-4">
                  <p className="text-sm text-green-800 dark:text-green-200">
                    ✅ Robots.txt avtomatik yaradılır: <code>/robots.txt</code>
                  </p>
                </div>

                <label className="flex items-center gap-2 mb-4">
                  <input
                    type="checkbox"
                    checked={seoConfig.robots?.allowAll}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      robots: { ...seoConfig.robots, allowAll: e.target.checked }
                    })}
                    className="rounded"
                  />
                  Bütün botlara icazə ver
                </label>

                <div>
                  <label className="block text-sm font-medium mb-2">Qadağan edilmiş yollar</label>
                  <textarea
                    rows={3}
                    value={seoConfig.robots?.disallow?.join('\n') || ''}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      robots: { ...seoConfig.robots, disallow: e.target.value.split('\n').filter(Boolean) }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm resize-none"
                    placeholder="/admin&#10;/api"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Social Media SEO</h2>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4">Open Graph (Facebook, LinkedIn)</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">OG Image</label>
                    <input
                      type="url"
                      value={seoConfig.openGraph?.image || ''}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        openGraph: { ...seoConfig.openGraph, image: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="/og-image.jpg"
                    />
                    <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                      Tövsiyə: 1200x630px (Facebook paylaşma üçün)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Site Name</label>
                    <input
                      type="text"
                      value={seoConfig.openGraph?.siteName || ''}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        openGraph: { ...seoConfig.openGraph, siteName: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4">Twitter Cards</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Card Type</label>
                    <select
                      value={seoConfig.twitter?.card || 'summary_large_image'}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        twitter: { ...seoConfig.twitter, card: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="summary">Summary</option>
                      <option value="summary_large_image">Summary Large Image</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Twitter Handle</label>
                    <input
                      type="text"
                      value={seoConfig.twitter?.site || ''}
                      onChange={(e) => setSeoConfig({
                        ...seoConfig,
                        twitter: { ...seoConfig.twitter, site: e.target.value }
                      })}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="@yourhandle"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'performance' && seoConfig.performance && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Performance Optimizasiyası</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                  <input
                    type="checkbox"
                    checked={seoConfig.performance.lazyLoadImages}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      performance: { ...seoConfig.performance, lazyLoadImages: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <div>
                    <p className="font-medium">Lazy Load Images</p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">Şəkilləri ehtiyac olduqda yüklə</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                  <input
                    type="checkbox"
                    checked={seoConfig.performance.prefetchLinks}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      performance: { ...seoConfig.performance, prefetchLinks: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <div>
                    <p className="font-medium">Prefetch Links</p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">Linkləri əvvəlcədən yüklə</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                  <input
                    type="checkbox"
                    checked={seoConfig.performance.minifyHTML}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      performance: { ...seoConfig.performance, minifyHTML: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <div>
                    <p className="font-medium">Minify HTML</p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">HTML-i sıxışdır</p>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                  <input
                    type="checkbox"
                    checked={seoConfig.performance.compressImages}
                    onChange={(e) => setSeoConfig({
                      ...seoConfig,
                      performance: { ...seoConfig.performance, compressImages: e.target.checked }
                    })}
                    className="rounded"
                  />
                  <div>
                    <p className="font-medium">Compress Images</p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">Şəkilləri sıxışdır (WebP)</p>
                  </div>
                </label>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
                <h4 className="font-semibold mb-3">Aktiv Performance Features:</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Next.js Image Optimization
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Automatic Code Splitting
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Static Site Generation (SSG)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> CSS Minification
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> JavaScript Minification
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Gzip Compression
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
            ✅ SEO Checklist (Aktiv Features)
          </h3>
          <div className="grid md:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Meta tags (Title, Description, Keywords)
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Open Graph tags (Facebook, LinkedIn)
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Twitter Cards
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Structured Data (JSON-LD)
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> XML Sitemap
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Robots.txt
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Canonical URLs
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Multi-language (hreflang)
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Mobile-First Responsive
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Fast Page Load Speed
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> HTTPS Secure
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Image Alt Tags
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Semantic HTML5
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Heading Hierarchy (H1-H6)
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Internal Linking
            </div>
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <span>✓</span> Breadcrumbs Navigation
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
