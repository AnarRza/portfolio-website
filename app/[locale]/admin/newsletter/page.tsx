'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaEnvelope, FaCheckCircle, FaTimesCircle, FaTrash, FaUserCheck, FaUserTimes, FaDownload, FaSearch, FaFilter } from 'react-icons/fa';

interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
  active: boolean;
}

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const fetchSubscribers = async () => {
    try {
      const res = await fetch('/api/admin/newsletter');
      if (res.ok) {
        const data = await res.json();
        setSubscribers(data.subscribers || []);
      }
    } catch (error) {
      console.error('Failed to fetch subscribers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (subscriberId: string, action: 'activate' | 'deactivate' | 'delete') => {
    try {
      const res = await fetch('/api/admin/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, subscriberId }),
      });

      if (res.ok) {
        alert('Əməliyyat uğurla tamamlandı! ✅');
        fetchSubscribers();
      } else {
        alert('Xəta baş verdi! ❌');
      }
    } catch (error) {
      alert('Xəta baş verdi! ❌');
    }
  };

  const activeSubscribers = subscribers.filter(s => s.active);
  const inactiveSubscribers = subscribers.filter(s => !s.active);

  const filteredSubscribers = subscribers
    .filter(s => {
      const matchesSearch = s.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = 
        filterStatus === 'all' ? true :
        filterStatus === 'active' ? s.active :
        !s.active;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime());

  const exportToCSV = () => {
    const csv = [
      ['#', 'Email', 'Abunə Tarixi', 'Status'].join(','),
      ...filteredSubscribers.map((sub, idx) => [
        idx + 1,
        sub.email,
        new Date(sub.subscribedAt).toLocaleDateString('az-AZ'),
        sub.active ? 'Aktiv' : 'Passiv'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            Newsletter Abunəçiləri
          </h1>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <FaDownload /> CSV Export
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800 dark:text-gray-100 font-medium">Cəmi Abunəçi</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{subscribers.length}</p>
              </div>
              <FaEnvelope className="text-4xl text-blue-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800 dark:text-gray-100 font-medium">Aktiv Abunəçi</p>
                <p className="text-3xl font-bold text-green-600">{activeSubscribers.length}</p>
              </div>
              <FaCheckCircle className="text-4xl text-green-500" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800 dark:text-gray-100 font-medium">Passiv Abunəçi</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white">{inactiveSubscribers.length}</p>
              </div>
              <FaTimesCircle className="text-4xl text-gray-700 dark:text-gray-300" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600" />
              <input
                type="text"
                placeholder="Email axtar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="relative">
              <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-600" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Hamısı ({subscribers.length})</option>
                <option value="active">Aktiv ({activeSubscribers.length})</option>
                <option value="inactive">Passiv ({inactiveSubscribers.length})</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              Abunəçilər Siyahısı ({filteredSubscribers.length})
            </h2>
          </div>

          {filteredSubscribers.length === 0 ? (
            <div className="text-center py-12">
              <FaEnvelope className="mx-auto text-6xl text-gray-600 mb-4" />
              <p className="text-gray-700 dark:text-gray-700 dark:text-gray-200 text-lg font-medium">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Heç bir abunəçi tapılmadı' 
                  : 'Hələ abunəçi yoxdur'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                    <th className="text-left py-4 px-4 font-semibold">#</th>
                    <th className="text-left py-4 px-4 font-semibold">Email</th>
                    <th className="text-left py-4 px-4 font-semibold">Abunə Tarixi</th>
                    <th className="text-left py-4 px-4 font-semibold">Status</th>
                    <th className="text-right py-4 px-4 font-semibold">Əməliyyatlar</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscribers.map((subscriber, index) => (
                    <tr
                      key={subscriber.id}
                      className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="py-3 px-4">{index + 1}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <FaEnvelope className="text-gray-600" />
                          <span className="text-gray-800 dark:text-gray-100 font-medium">{subscriber.email}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-800 dark:text-gray-100 font-medium">
                        <div>
                          {new Date(subscriber.subscribedAt).toLocaleDateString('az-AZ', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-700 dark:text-gray-200">
                          {new Date(subscriber.subscribedAt).toLocaleTimeString('az-AZ', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {subscriber.active ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                            <FaCheckCircle /> Aktiv
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                            <FaTimesCircle /> Passiv
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          {subscriber.active ? (
                            <button
                              onClick={() => handleAction(subscriber.id, 'deactivate')}
                              className="p-2 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded transition-colors"
                              title="Passiv et"
                            >
                              <FaUserTimes />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleAction(subscriber.id, 'activate')}
                              className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                              title="Aktiv et"
                            >
                              <FaUserCheck />
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm('Bu abunəçini silmək istədiyinizdən əminsiniz?')) {
                                handleAction(subscriber.id, 'delete');
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                            title="Sil"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
            ℹ️ Məlumat
          </h3>
          <ul className="space-y-2 text-blue-800 dark:text-blue-200">
            <li>• Yeni blog yazısı dərc edəndə <strong>aktiv</strong> abunəçilərə avtomatik email göndərilir</li>
            <li>• Passiv abunəçilərə email göndərilməz</li>
            <li>• Abunəçiləri silmək və ya passiv etmək mümkündür</li>
            <li>• Email bildirişləri 3 dildə göndərilir (AZ, EN, RU)</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
