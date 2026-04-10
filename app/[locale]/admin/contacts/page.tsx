'use client';

import { useState } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { FaEnvelope, FaTrash, FaCheck, FaClock } from 'react-icons/fa';

export default function AdminContactsPage() {
  const [messages] = useState([
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      subject: 'Website Development',
      message: 'Salam, veb sayt hazırlamaq istəyirəm. Qiymət nədir?',
      date: '2024-01-15 14:30',
      read: false,
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      subject: 'Collaboration',
      message: 'Bir layihə üzərində birlikdə işləmək istərdim.',
      date: '2024-01-14 10:15',
      read: true,
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob@example.com',
      subject: 'Question',
      message: 'Next.js ilə bağlı bir sualım var.',
      date: '2024-01-13 16:45',
      read: true,
    },
  ]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Contact Messages
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600 dark:text-gray-100">Total Messages</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">45</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600 dark:text-gray-100">Unread</p>
            <p className="text-2xl font-bold text-orange-600">12</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600 dark:text-gray-100">Read</p>
            <p className="text-2xl font-bold text-green-600">33</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          {messages.map((message, index) => (
            <div
              key={message.id}
              className={`p-6 ${
                index !== messages.length - 1
                  ? 'border-b border-gray-200 dark:border-gray-700'
                  : ''
              } ${
                !message.read
                  ? 'bg-blue-50 dark:bg-blue-900/10'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700'
              } transition-colors`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                      {message.name}
                    </h3>
                    {!message.read && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-100 mb-2">
                    {message.email}
                  </p>
                  <p className="text-md font-semibold text-gray-700 dark:text-gray-50 mb-2">
                    {message.subject}
                  </p>
                  <p className="text-gray-700 dark:text-gray-50 mb-3">
                    {message.message}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 dark:text-gray-100">
                    <FaClock className="text-xs" />
                    {message.date}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!message.read && (
                    <button className="text-green-600 hover:text-green-800" title="Mark as read">
                      <FaCheck />
                    </button>
                  )}
                  <button className="text-blue-600 hover:text-blue-800" title="Reply">
                    <FaEnvelope />
                  </button>
                  <button className="text-red-600 hover:text-red-800" title="Delete">
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

