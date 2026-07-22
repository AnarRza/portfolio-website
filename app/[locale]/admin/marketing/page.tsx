'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaWhatsapp, FaBullhorn, FaEye, FaCalendar, FaChartLine, FaCog } from 'react-icons/fa';
import ColorPicker from '@/components/admin/ColorPicker';

export default function AdminMarketingPage() {
  const [config, setConfig] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('whatsapp');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [configRes, consultRes] = await Promise.all([
        fetch('/api/site-config'),
        fetch('/api/admin/consultations')
      ]);

      if (configRes.ok) {
        const configData = await configRes.json();
        setConfig(configData);
      } else {
        console.error('Failed to fetch config, using defaults');
        
        const defaultConfig = {
          whatsapp: {
            enabled: false,
            phoneNumber: '',
            message: { az: '', en: '', ru: '' },
            position: 'right',
            color: '#25D366'
          },
          floatingCTA: {
            enabled: false,
            message: { az: '', en: '', ru: '' },
            buttonText: { az: '', en: '', ru: '' },
            link: '',
            backgroundColor: '#3B82F6',
            textColor: '#FFFFFF'
          },
          liveVisitors: {
            enabled: true,
            showOnPages: ['home'],
            currentVisitors: 0,
            todayVisitors: 0,
            totalVisitors: 0,
            position: 'top-right'
          },
          googleAnalytics: {
            enabled: false,
            measurementId: ''
          },
          yandexMetrica: {
            enabled: false,
            counterId: ''
          }
        };
        setConfig(defaultConfig);
      }

      if (consultRes.ok) {
        const consultData = await consultRes.json();
        setConsultations(consultData.consultations || []);
      } else {
        setConsultations([]);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      
      const defaultConfig = {
        whatsapp: {
          enabled: false,
          phoneNumber: '',
          message: { az: '', en: '', ru: '' },
          position: 'right',
          color: '#25D366'
        },
        floatingCTA: {
          enabled: false,
          message: { az: '', en: '', ru: '' },
          buttonText: { az: '', en: '', ru: '' },
          link: '',
          backgroundColor: '#3B82F6',
          textColor: '#FFFFFF'
        },
        liveVisitors: {
            enabled: true,
            showOnPages: ['home'],
            currentVisitors: 0,
            todayVisitors: 0,
            totalVisitors: 0,
            position: 'top-right'
          },
        googleAnalytics: {
          enabled: false,
          measurementId: ''
        },
        yandexMetrica: {
          enabled: false,
          counterId: ''
        }
      };
      setConfig(defaultConfig);
      setConsultations([]);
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
        alert('Marketing parametrləri uğurla yadda saxlanıldı! ✅');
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

  if (!config) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-100 mb-4">Konfiqurasiya yüklənmədi</p>
          <button
            onClick={fetchData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Yenidən Yüklə
          </button>
        </div>
      </AdminLayout>
    );
  }

  const tabs = [
    { id: 'whatsapp', label: 'WhatsApp', icon: FaWhatsapp },
    { id: 'cta', label: 'Floating CTA', icon: FaBullhorn },
    { id: 'analytics', label: 'Analytics Widget', icon: FaEye },
    { id: 'consultations', label: 'Müraciətlər', icon: FaCalendar },
    { id: 'seo', label: 'SEO & Analytics', icon: FaChartLine },
  ];

  const pendingConsultations = consultations.filter(c => c.status === 'pending');

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
              Marketing Tools
            </h1>
            <p className="text-gray-600 dark:text-gray-100 mt-2">
              WhatsApp, CTA, Analytics və digər marketing alətləri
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Canlı Ziyarətçi</p>
                <p className="text-4xl font-bold">{config.liveVisitors?.currentVisitors || 0}</p>
              </div>
              <FaEye className="text-4xl opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Bu Gün</p>
                <p className="text-4xl font-bold">{config.liveVisitors?.todayVisitors || 0}</p>
              </div>
              <FaChartLine className="text-4xl opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Ümumi</p>
                <p className="text-4xl font-bold">{config.liveVisitors?.totalVisitors || 0}</p>
              </div>
              <FaChartLine className="text-4xl opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Gözləyən Müraciət</p>
                <p className="text-4xl font-bold">{pendingConsultations.length}</p>
              </div>
              <FaCalendar className="text-4xl opacity-50" />
            </div>
          </div>
        </div>

        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-4 text-sm font-medium flex items-center gap-2 ${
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

          {activeTab === 'whatsapp' && config.whatsapp && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">WhatsApp Chat Button</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.whatsapp.enabled}
                    onChange={(e) => setConfig({
                      ...config,
                      whatsapp: { ...config.whatsapp, enabled: e.target.checked }
                    })}
                    className="rounded"
                  />
                  Aktivdir
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Telefon Nömrəsi</label>
                <input
                  type="tel"
                  value={config.whatsapp.phoneNumber}
                  onChange={(e) => setConfig({
                    ...config,
                    whatsapp: { ...config.whatsapp, phoneNumber: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="+994501234567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">İlkin Mesaj</label>
                <div className="grid grid-cols-1 gap-2">
                  {['az', 'en', 'ru'].map(lang => (
                    <textarea
                      key={lang}
                      placeholder={`Mesaj (${lang.toUpperCase()})`}
                      value={config.whatsapp.message[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        whatsapp: {
                          ...config.whatsapp,
                          message: { ...config.whatsapp.message, [lang]: e.target.value }
                        }
                      })}
                      className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white h-20 resize-none"
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Qarşılama Mesajı</label>
                <div className="grid grid-cols-1 gap-2 mb-3">
                  {['az', 'en', 'ru'].map(lang => (
                    <input
                      key={lang}
                      type="text"
                      placeholder={`Qarşılama (${lang.toUpperCase()})`}
                      value={config.whatsapp.welcomeMessage[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        whatsapp: {
                          ...config.whatsapp,
                          welcomeMessage: { ...config.whatsapp.welcomeMessage, [lang]: e.target.value }
                        }
                      })}
                      className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  ))}
                </div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.whatsapp.showWelcomeMessage}
                    onChange={(e) => setConfig({
                      ...config,
                      whatsapp: { ...config.whatsapp, showWelcomeMessage: e.target.checked }
                    })}
                    className="rounded"
                  />
                  Qarşılama mesajını göstər
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Düymə Rəngi</label>
                  <ColorPicker
                    color={config.whatsapp.buttonColor}
                    onChangeComplete={(color) => setConfig({
                      ...config,
                      whatsapp: { ...config.whatsapp, buttonColor: color.hex }
                    })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Mövqe</label>
                  <select
                    value={config.whatsapp.position}
                    onChange={(e) => setConfig({
                      ...config,
                      whatsapp: { ...config.whatsapp, position: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="bottom-right">Sağ aşağı</option>
                    <option value="bottom-left">Sol aşağı</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cta' && config.floatingCTA && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Floating CTA Bar</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.floatingCTA.enabled}
                    onChange={(e) => setConfig({
                      ...config,
                      floatingCTA: { ...config.floatingCTA, enabled: e.target.checked }
                    })}
                    className="rounded"
                  />
                  Aktivdir
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mesaj</label>
                <div className="grid grid-cols-1 gap-2">
                  {['az', 'en', 'ru'].map(lang => (
                    <input
                      key={lang}
                      type="text"
                      placeholder={`Mesaj (${lang.toUpperCase()})`}
                      value={config.floatingCTA.message[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        floatingCTA: {
                          ...config.floatingCTA,
                          message: { ...config.floatingCTA.message, [lang]: e.target.value }
                        }
                      })}
                      className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Düymə Mətni</label>
                <div className="grid grid-cols-3 gap-2">
                  {['az', 'en', 'ru'].map(lang => (
                    <input
                      key={lang}
                      type="text"
                      placeholder={lang.toUpperCase()}
                      value={config.floatingCTA.buttonText[lang]}
                      onChange={(e) => setConfig({
                        ...config,
                        floatingCTA: {
                          ...config.floatingCTA,
                          buttonText: { ...config.floatingCTA.buttonText, [lang]: e.target.value }
                        }
                      })}
                      className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Fon Rəngi</label>
                  <ColorPicker
                    color={config.floatingCTA.backgroundColor}
                    onChangeComplete={(color) => setConfig({
                      ...config,
                      floatingCTA: { ...config.floatingCTA, backgroundColor: color.hex }
                    })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Mətn Rəngi</label>
                  <ColorPicker
                    color={config.floatingCTA.textColor}
                    onChangeComplete={(color) => setConfig({
                      ...config,
                      floatingCTA: { ...config.floatingCTA, textColor: color.hex }
                    })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Mövqe</label>
                  <select
                    value={config.floatingCTA.position}
                    onChange={(e) => setConfig({
                      ...config,
                      floatingCTA: { ...config.floatingCTA, position: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="top">Yuxarı</option>
                    <option value="bottom">Aşağı</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Gecikmə (ms)</label>
                  <input
                    type="number"
                    value={config.floatingCTA.showDelay}
                    onChange={(e) => setConfig({
                      ...config,
                      floatingCTA: { ...config.floatingCTA, showDelay: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.floatingCTA.dismissible}
                  onChange={(e) => setConfig({
                    ...config,
                    floatingCTA: { ...config.floatingCTA, dismissible: e.target.checked }
                  })}
                  className="rounded"
                />
                Bağlana bilər (X düyməsi)
              </label>
            </div>
          )}

          {activeTab === 'analytics' && config.liveVisitors && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Live Visitor Counter</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.liveVisitors.enabled}
                    onChange={(e) => setConfig({
                      ...config,
                      analytics: { ...config.liveVisitors, enabled: e.target.checked }
                    })}
                    className="rounded"
                  />
                  Aktivdir
                </label>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Canlı Ziyarətçi</label>
                  <input
                    type="number"
                    value={config.liveVisitors.currentVisitors}
                    onChange={(e) => setConfig({
                      ...config,
                      analytics: { ...config.liveVisitors, currentVisitors: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Bu Gün</label>
                  <input
                    type="number"
                    value={config.liveVisitors.todayVisitors}
                    onChange={(e) => setConfig({
                      ...config,
                      analytics: { ...config.liveVisitors, todayVisitors: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Ümumi</label>
                  <input
                    type="number"
                    value={config.liveVisitors.totalVisitors}
                    onChange={(e) => setConfig({
                      ...config,
                      analytics: { ...config.liveVisitors, totalVisitors: parseInt(e.target.value) }
                    })}
                    className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mövqe</label>
                <select
                  value={config.liveVisitors.position}
                  onChange={(e) => setConfig({
                    ...config,
                    analytics: { ...config.liveVisitors, position: e.target.value }
                  })}
                  className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="top-right">Sağ yuxarı</option>
                  <option value="top-left">Sol yuxarı</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'consultations' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Pulsuz Məsləhət Müraciətləri</h2>

              {consultations.length === 0 ? (
                <div className="text-center py-12">
                  <FaCalendar className="mx-auto text-6xl text-gray-600 dark:text-gray-300 mb-4" />
                  <p className="text-gray-700 dark:text-gray-300">Müraciət yoxdur</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {consultations.map(consultation => (
                    <div key={consultation.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold">{consultation.name}</h3>
                          <p className="text-sm text-gray-600">{consultation.email}</p>
                          <p className="text-sm text-gray-600">{consultation.phone}</p>
                          {consultation.company && (
                            <p className="text-sm text-gray-700 dark:text-gray-300">{consultation.company}</p>
                          )}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          consultation.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          consultation.status === 'contacted' ? 'bg-blue-100 text-blue-700' :
                          consultation.status === 'scheduled' ? 'bg-purple-100 text-purple-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {consultation.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-gray-700 dark:text-gray-300">Layihə: </span>
                          <span className="font-medium">{consultation.projectType}</span>
                        </div>
                        <div>
                          <span className="text-gray-700 dark:text-gray-300">Büdcə: </span>
                          <span className="font-medium">{consultation.budget}</span>
                        </div>
                        {consultation.preferredDate && (
                          <div>
                            <span className="text-gray-700 dark:text-gray-300">Tarix: </span>
                            <span className="font-medium">{consultation.preferredDate}</span>
                          </div>
                        )}
                        {consultation.preferredTime && (
                          <div>
                            <span className="text-gray-700 dark:text-gray-300">Saat: </span>
                            <span className="font-medium">{consultation.preferredTime}</span>
                          </div>
                        )}
                      </div>
                      {consultation.message && (
                        <p className="text-sm text-gray-700 dark:text-gray-50 bg-gray-50 dark:bg-gray-700 p-3 rounded">
                          {consultation.message}
                        </p>
                      )}
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-3">
                        {new Date(consultation.submittedAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">SEO & Google Analytics</h2>
              
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Google Analytics Setup</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Measurement ID</label>
                  <input
                    type="text"
                    value={config.googleAnalytics?.measurementId || ''}
                    onChange={(e) => setConfig({
                      ...config,
                      googleAnalytics: {
                        ...(config.googleAnalytics || {}),
                        measurementId: e.target.value
                      }
                    })}
                    placeholder="G-XXXXXXXXXX"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                  <p className="text-xs text-gray-700 dark:text-gray-300 mt-2">
                    Google Analytics hesabınızdan Measurement ID əlavə edin
                  </p>
                </div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">SEO Features (Aktiv)</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Meta tags optimization
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Open Graph tags
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Twitter Cards
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Sitemap (sitemap.xml)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Robots.txt
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Structured data (JSON-LD)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> Multi-language support
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
