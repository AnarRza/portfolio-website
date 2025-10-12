'use client';

import AdminLayout from '@/components/layout/AdminLayout';
import { FaBlog, FaProjectDiagram, FaComments, FaEnvelope, FaEye, FaHeart } from 'react-icons/fa';

export default function AdminDashboard() {
  const stats = [
    {
      title: 'Blog Posts',
      value: '12',
      icon: FaBlog,
      color: 'bg-blue-500',
      change: '+3 this month',
    },
    {
      title: 'Projects',
      value: '8',
      icon: FaProjectDiagram,
      color: 'bg-purple-500',
      change: '+2 this month',
    },
    {
      title: 'Testimonials',
      value: '24',
      icon: FaComments,
      color: 'bg-green-500',
      change: '+5 this month',
    },
    {
      title: 'Messages',
      value: '45',
      icon: FaEnvelope,
      color: 'bg-orange-500',
      change: '+12 new',
    },
  ];

  const recentActivity = [
    { action: 'New blog post published', time: '2 hours ago', icon: FaBlog },
    { action: 'New message received', time: '5 hours ago', icon: FaEnvelope },
    { action: 'Project updated', time: '1 day ago', icon: FaProjectDiagram },
    { action: 'New testimonial added', time: '2 days ago', icon: FaComments },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
          Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon className="text-2xl text-white" />
                  </div>
                </div>
                <h3 className="text-gray-600 dark:text-gray-100 text-sm font-medium">
                  {stat.title}
                </h3>
                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
                  {stat.value}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 dark:text-gray-100 mt-2">
                  {stat.change}
                </p>
              </div>
            );
          })}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Recent Activity
          </h2>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Icon className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-800 dark:text-white font-medium">
                      {activity.action}
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 dark:text-gray-100">
                      {activity.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all">
            <FaBlog className="text-3xl mb-2" />
            <p className="font-bold">Create Blog Post</p>
          </button>
          <button className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all">
            <FaProjectDiagram className="text-3xl mb-2" />
            <p className="font-bold">Add Project</p>
          </button>
          <button className="bg-gradient-to-r from-orange-600 to-red-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all">
            <FaEnvelope className="text-3xl mb-2" />
            <p className="font-bold">View Messages</p>
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}

