'use client';

import { useState, useEffect } from 'react';
import { FaEye, FaCheck, FaTimes, FaTrash, FaFilter, FaEnvelope, FaPhone } from 'react-icons/fa';
import AdminLayout from '@/components/layout/AdminLayout';

interface Submission {
  id: string;
  timestamp: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  budget: string;
  projectTypes: string[];
  message: string;
  contactMethod: string;
  preferredTime: string;
  hasAttachment: boolean;
  attachmentName: string;
  status: 'pending' | 'contacted' | 'completed';
  read: boolean;
  ip: string;
}

export default function ContactSubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'contacted' | 'completed'>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/contact-submissions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data);
      }
    } catch (error) {
      console.error('Failed to fetch submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/contact-submissions', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id, status })
      });

      if (res.ok) {
        fetchSubmissions();
        alert('Status yeniləndi!');
      }
    } catch (error) {
      console.error('Update error:', error);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch('/api/contact-submissions', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id, read: true })
      });
      fetchSubmissions();
    } catch (error) {
      console.error('Mark as read error:', error);
    }
  };

  const deleteSubmission = async (id: string) => {
    if (!confirm('Bu müraciəti silmək istədiyinizdən əminsiniz?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/contact-submissions', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id })
      });

      if (res.ok) {
        fetchSubmissions();
        alert('Müraciət silindi!');
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const filteredSubmissions = submissions.filter(s => 
    filter === 'all' || s.status === filter
  );

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    contacted: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800'
  };

  const statusLabels = {
    pending: 'Gözləyir',
    contacted: 'Əlaqə saxlanıldı',
    completed: 'Tamamlandı'
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">Yüklənir...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Contact Müraciətləri</h1>
          <p className="text-gray-600 mt-2">
            Cəmi: {submissions.length} müraciət | 
            Oxunmamış: {submissions.filter(s => !s.read).length}
          </p>
        </div>

        <div className="flex gap-2">
          {['all', 'pending', 'contacted', 'completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <FaFilter className="inline mr-2" />
              {f === 'all' ? 'Hamısı' : statusLabels[f as keyof typeof statusLabels]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Tarix</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Ad</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Email / Telefon</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Layihə Növü</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase">Əməliyyatlar</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredSubmissions.map(submission => (
              <tr 
                key={submission.id}
                className={`hover:bg-gray-50 transition-colors ${
                  !submission.read ? 'bg-blue-50' : ''
                }`}
              >
                <td className="px-6 py-4 text-sm text-gray-900">
                  {new Date(submission.timestamp).toLocaleDateString('az-AZ', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    {!submission.read && (
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                    )}
                    <div>
                      <div className="text-sm font-medium text-gray-900">{submission.name}</div>
                      {submission.company && (
                        <div className="text-xs text-gray-700 dark:text-gray-300">{submission.company}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex flex-col gap-1">
                    <a href={`mailto:${submission.email}`} className="text-blue-600 hover:underline flex items-center gap-1">
                      <FaEnvelope className="text-xs" />
                      {submission.email}
                    </a>
                    {submission.phone && (
                      <a href={`tel:${submission.phone}`} className="text-green-600 hover:underline flex items-center gap-1">
                        <FaPhone className="text-xs" />
                        {submission.phone}
                      </a>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex flex-wrap gap-1">
                    {submission.projectTypes.slice(0, 2).map((type, idx) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 rounded text-xs">
                        {type}
                      </span>
                    ))}
                    {submission.projectTypes.length > 2 && (
                      <span className="px-2 py-1 bg-gray-200 rounded text-xs">
                        +{submission.projectTypes.length - 2}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[submission.status]}`}>
                    {statusLabels[submission.status]}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedSubmission(submission);
                        if (!submission.read) markAsRead(submission.id);
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      title="Ətraflı"
                    >
                      <FaEye />
                    </button>
                    
                    {submission.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(submission.id, 'contacted')}
                        className="p-2 text-green-600 hover:bg-green-50 rounded"
                        title="Əlaqə saxlanıldı"
                      >
                        <FaCheck />
                      </button>
                    )}
                    
                    {submission.status === 'contacted' && (
                      <button
                        onClick={() => updateStatus(submission.id, 'completed')}
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded"
                        title="Tamamlandı"
                      >
                        <FaCheck />
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteSubmission(submission.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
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

        {filteredSubmissions.length === 0 && (
          <div className="text-center py-12 text-gray-700 dark:text-gray-300">
            Müraciət tapılmadı
          </div>
        )}
      </div>

      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Müraciət Detalları</h2>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Ad Soyad</label>
                  <p className="text-lg">{selectedSubmission.name}</p>
                </div>
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Status</label>
                  <div>
                    <select
                      value={selectedSubmission.status}
                      onChange={(e) => {
                        updateStatus(selectedSubmission.id, e.target.value);
                        setSelectedSubmission({ ...selectedSubmission, status: e.target.value as any });
                      }}
                      className="px-3 py-2 border rounded-lg"
                    >
                      <option value="pending">Gözləyir</option>
                      <option value="contacted">Əlaqə saxlanıldı</option>
                      <option value="completed">Tamamlandı</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Email</label>
                  <a href={`mailto:${selectedSubmission.email}`} className="text-blue-600 hover:underline block">
                    {selectedSubmission.email}
                  </a>
                </div>
                {selectedSubmission.phone && (
                  <div>
                    <label className="text-gray-800 dark:text-gray-100 font-medium">Telefon</label>
                    <a href={`tel:${selectedSubmission.phone}`} className="text-green-600 hover:underline block">
                      {selectedSubmission.phone}
                    </a>
                  </div>
                )}
              </div>

              {selectedSubmission.company && (
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Şirkət</label>
                  <p>{selectedSubmission.company}</p>
                </div>
              )}

              {selectedSubmission.budget && (
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Büdcə</label>
                  <p>{selectedSubmission.budget} AZN</p>
                </div>
              )}

              <div>
                <label className="text-gray-800 dark:text-gray-100 font-medium">Layihə Növləri</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedSubmission.projectTypes.map((type, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-gray-800 dark:text-gray-100 font-medium">Mesaj</label>
                <p className="mt-2 p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {selectedSubmission.message}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Əlaqə metodu</label>
                  <p className="capitalize">{selectedSubmission.contactMethod}</p>
                </div>
                {selectedSubmission.preferredTime && (
                  <div>
                    <label className="text-gray-800 dark:text-gray-100 font-medium">Üstünlük verilən vaxt</label>
                    <p className="capitalize">{selectedSubmission.preferredTime}</p>
                  </div>
                )}
              </div>

              {selectedSubmission.hasAttachment && (
                <div>
                  <label className="text-gray-800 dark:text-gray-100 font-medium">Əlavə fayl</label>
                  <p className="text-blue-600">{selectedSubmission.attachmentName}</p>
                </div>
              )}

              <div className="pt-4 border-t text-sm text-gray-700 dark:text-gray-300">
                <p>Tarix: {new Date(selectedSubmission.timestamp).toLocaleString('az-AZ')}</p>
                <p>IP: {selectedSubmission.ip}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </AdminLayout>
  );
}
