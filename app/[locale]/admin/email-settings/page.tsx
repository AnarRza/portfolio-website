'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaSave, FaEnvelope, FaServer, FaKey, FaUser, FaReply, FaCog, FaCheckCircle, FaTimesCircle, FaPaperPlane } from 'react-icons/fa';

interface EmailConfig {
  enabled: boolean;
  provider: string;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
  };
  from: {
    name: string;
    email: string;
  };
  replyTo: {
    name: string;
    email: string;
  };
  templates: {
    newBlog: {
      subject: {
        az: string;
        en: string;
        ru: string;
      };
      enabled: boolean;
    };
  };
  testMode: boolean;
  testEmail: string;
}

const defaultConfig: EmailConfig = {
  enabled: true,
  provider: 'smtp',
  smtp: {
    host: '',
    port: 587,
    secure: false,
    user: '',
    password: ''
  },
  from: {
    name: 'Portfolio',
    email: 'noreply@yourwebsite.com'
  },
  replyTo: {
    name: 'Support',
    email: 'support@yourwebsite.com'
  },
  templates: {
    newBlog: {
      subject: {
        az: 'Yeni Blog Yazısı - {{title}}',
        en: 'New Blog Post - {{title}}',
        ru: 'Новая Статья - {{title}}'
      },
      enabled: true
    }
  },
  testMode: true,
  testEmail: 'test@example.com'
};

export default function EmailSettingsPage() {
  const [config, setConfig] = useState<EmailConfig>(defaultConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/admin/email-config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data && Object.keys(data).length > 0 ? data : defaultConfig);
      }
    } catch (error) {
      console.error('Failed to fetch email config:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/email-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        alert('Email konfiqurasiyası uğurla yadda saxlanıldı! ✅');
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await fetch('/api/admin/email-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test' }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert('✅ Test email uğurla göndərildi! Inbox-unuzu yoxlayın.');
      } else {
        alert('⚠️ Test email göndərilmədi. Konfiqurasiyaları yoxlayın.');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    } finally {
      setTesting(false);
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
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Email Parametrləri
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={handleTest}
              disabled={testing || !config.enabled}
              className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FaPaperPlane />
              {testing ? 'Göndərilir...' : 'Test Email Göndər'}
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

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">Email Sistemi</h2>
              <p className="text-gray-600 dark:text-gray-100">
                Newsletter bildirişləri və email göndərmə sisteminin konfiqurasiyası
              </p>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <span className="text-lg font-semibold">
                {config.enabled ? 'Aktiv' : 'Passiv'}
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-14 h-8 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-7 after:w-7 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </div>
            </label>
          </div>
        </div>

        {config.testMode && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <FaTimesCircle className="text-xl" />
              <div>
                <strong>Test Modu Aktivdir:</strong> Email-lər əslində göndərilmir, yalnız console-da göstərilir.
                Production-da test modu-nu söndürün.
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <FaServer className="text-blue-600" />
              SMTP Parametrləri
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">SMTP Host</label>
                <input
                  type="text"
                  value={config.smtp.host}
                  onChange={(e) => setConfig({
                    ...config,
                    smtp: { ...config.smtp, host: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="smtp.gmail.com"
                />
                <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                  Məsələn: smtp.gmail.com, smtp.sendgrid.net, smtp.mailgun.org
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Port</label>
                  <input
                    type="number"
                    value={config.smtp.port}
                    onChange={(e) => setConfig({
                      ...config,
                      smtp: { ...config.smtp, port: parseInt(e.target.value) }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">587 (TLS) və ya 465 (SSL)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Secure (SSL/TLS)</label>
                  <select
                    value={config.smtp.secure ? 'true' : 'false'}
                    onChange={(e) => setConfig({
                      ...config,
                      smtp: { ...config.smtp, secure: e.target.value === 'true' }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="false">TLS (587)</option>
                    <option value="true">SSL (465)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <FaUser className="inline mr-2" />
                  SMTP İstifadəçi
                </label>
                <input
                  type="text"
                  value={config.smtp.user}
                  onChange={(e) => setConfig({
                    ...config,
                    smtp: { ...config.smtp, user: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="your-email@gmail.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <FaKey className="inline mr-2" />
                  SMTP Parol
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={config.smtp.password}
                    onChange={(e) => setConfig({
                      ...config,
                      smtp: { ...config.smtp, password: e.target.value }
                    })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-700 dark:text-gray-300 hover:text-gray-700"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                  Gmail üçün App Password lazımdır
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <FaEnvelope className="text-green-600" />
              Email Parametrləri
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Göndərən Ad</label>
                <input
                  type="text"
                  value={config.from.name}
                  onChange={(e) => setConfig({
                    ...config,
                    from: { ...config.from, name: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Portfolio"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Göndərən Email</label>
                <input
                  type="email"
                  value={config.from.email}
                  onChange={(e) => setConfig({
                    ...config,
                    from: { ...config.from, email: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="noreply@yourwebsite.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <FaReply className="inline mr-2" />
                  Reply-To Ad
                </label>
                <input
                  type="text"
                  value={config.replyTo.name}
                  onChange={(e) => setConfig({
                    ...config,
                    replyTo: { ...config.replyTo, name: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="Support"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Reply-To Email</label>
                <input
                  type="email"
                  value={config.replyTo.email}
                  onChange={(e) => setConfig({
                    ...config,
                    replyTo: { ...config.replyTo, email: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="support@yourwebsite.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Test Email</label>
                <input
                  type="email"
                  value={config.testEmail}
                  onChange={(e) => setConfig({ ...config, testEmail: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  placeholder="test@example.com"
                />
                <p className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                  Test email göndərmək üçün istifadə olunur
                </p>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.testMode}
                    onChange={(e) => setConfig({ ...config, testMode: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">Test Modu (Development)</span>
                </label>
                <p className="text-xs text-gray-700 dark:text-gray-300 mt-1 ml-6">
                  Test modunda email-lər göndərilmir, yalnız console-da göstərilir
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <FaCog className="text-purple-600" />
            Email Şablonları
          </h2>

          <div className="space-y-4">
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Yeni Blog Yazısı Bildirişi</h3>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={config.templates.newBlog.enabled}
                    onChange={(e) => setConfig({
                      ...config,
                      templates: {
                        ...config.templates,
                        newBlog: { ...config.templates.newBlog, enabled: e.target.checked }
                      }
                    })}
                    className="rounded"
                  />
                  <span className="text-sm">Aktiv</span>
                </label>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject (AZ)</label>
                  <input
                    type="text"
                    value={config.templates.newBlog.subject.az}
                    onChange={(e) => setConfig({
                      ...config,
                      templates: {
                        ...config.templates,
                        newBlog: {
                          ...config.templates.newBlog,
                          subject: { ...config.templates.newBlog.subject, az: e.target.value }
                        }
                      }
                    })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subject (EN)</label>
                  <input
                    type="text"
                    value={config.templates.newBlog.subject.en}
                    onChange={(e) => setConfig({
                      ...config,
                      templates: {
                        ...config.templates,
                        newBlog: {
                          ...config.templates.newBlog,
                          subject: { ...config.templates.newBlog.subject, en: e.target.value }
                        }
                      }
                    })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subject (RU)</label>
                  <input
                    type="text"
                    value={config.templates.newBlog.subject.ru}
                    onChange={(e) => setConfig({
                      ...config,
                      templates: {
                        ...config.templates,
                        newBlog: {
                          ...config.templates.newBlog,
                          subject: { ...config.templates.newBlog.subject, ru: e.target.value }
                        }
                      }
                    })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <p className="text-xs text-gray-700 dark:text-gray-300">
                  <code>{'{{title}}'}</code> placeholder-i blog başlığı ilə əvəz ediləcək
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
            📝 Konfiqurasiya Təlimatları
          </h3>
          <div className="space-y-2 text-blue-800 dark:text-blue-200 text-sm">
            <p><strong>Gmail üçün:</strong></p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>SMTP Host: smtp.gmail.com</li>
              <li>Port: 587 (TLS) və ya 465 (SSL)</li>
              <li>2-Factor Authentication aktivləşdirin</li>
              <li>App Password yaradın (Settings → Security → App passwords)</li>
            </ul>
            <p className="mt-3"><strong>SendGrid üçün:</strong></p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>SMTP Host: smtp.sendgrid.net</li>
              <li>Port: 587</li>
              <li>User: apikey</li>
              <li>Password: SendGrid API Key</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
