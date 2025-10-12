'use client';

import { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import AdminLayout from '@/components/layout/AdminLayout';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSave, 
  FaTimes, 
  FaEye,
  FaCog,
  FaPalette,
  FaFont,
  FaSearch
} from 'react-icons/fa';

interface BlogPost {
  id: string;
  slug: { az: string; en: string; ru: string };
  title: { az: string; en: string; ru: string };
  excerpt: { az: string; en: string; ru: string };
  body: { az: string; en: string; ru: string };
  coverImage: string;
  publishedAt: string;
  updatedAt: string;
  readTime: number;
  author: string;
  category: string;
  tags: string[];
  featured: boolean;
  seo?: {
    metaTitle?: { az: string; en: string; ru: string };
    metaDescription?: { az: string; en: string; ru: string };
    keywords?: string[];
  };
}

interface BlogAppearance {
  titleFont: { family: string; size: number; weight: string; color: string };
  contentFont: { family: string; size: number; weight: string; color: string };
  accentColor: string;
  backgroundColor: string;
  cardBackground: string;
}

export default function BlogAdminPage() {
  const locale = useLocale();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [activeTab, setActiveTab] = useState<'list' | 'appearance'>('list');
  const [appearance, setAppearance] = useState<BlogAppearance>({
    titleFont: { family: 'Inter', size: 32, weight: '700', color: '#1F2937' },
    contentFont: { family: 'Inter', size: 16, weight: '400', color: '#4B5563' },
    accentColor: '#3B82F6',
    backgroundColor: '#FFFFFF',
    cardBackground: '#F9FAFB'
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPosts();
    fetchAppearance();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/blog/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppearance = async () => {
    try {
      const res = await fetch('/api/blog/appearance');
      if (res.ok) {
        const data = await res.json();
        setAppearance(data);
      }
    } catch (error) {
      console.error('Failed to fetch appearance:', error);
    }
  };

  const handleSavePost = async () => {
    if (!editingPost) return;

    try {
      const method = isNewPost ? 'POST' : 'PUT';
      const res = await fetch('/api/blog/posts', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPost)
      });

      if (res.ok) {
        await fetchPosts();
        setEditingPost(null);
        setIsNewPost(false);
        alert('Blog yazısı uğurla saxlanıldı!');
      }
    } catch (error) {
      console.error('Failed to save post:', error);
      alert('Xəta baş verdi!');
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Bu blog yazısını silmək istədiyinizə əminsiniz?')) return;

    try {
      const res = await fetch(`/api/blog/posts?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchPosts();
        alert('Blog yazısı silindi!');
      }
    } catch (error) {
      console.error('Failed to delete post:', error);
      alert('Xəta baş verdi!');
    }
  };

  const handleNewPost = () => {
    setIsNewPost(true);
    setEditingPost({
      id: Date.now().toString(),
      slug: { az: '', en: '', ru: '' },
      title: { az: '', en: '', ru: '' },
      excerpt: { az: '', en: '', ru: '' },
      body: { az: '', en: '', ru: '' },
      coverImage: '',
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      readTime: 5,
      author: 'Admin',
      category: 'Technology',
      tags: [],
      featured: false,
      seo: {
        metaTitle: { az: '', en: '', ru: '' },
        metaDescription: { az: '', en: '', ru: '' },
        keywords: []
      }
    });
  };

  const handleSaveAppearance = async () => {
    try {
      const res = await fetch('/api/blog/appearance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appearance)
      });

      if (res.ok) {
        alert('Görünüş ayarları saxlanıldı!');
      }
    } catch (error) {
      console.error('Failed to save appearance:', error);
      alert('Xəta baş verdi!');
    }
  };

  const filteredPosts = posts.filter(post => 
    post.title[locale as keyof typeof post.title]?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.excerpt[locale as keyof typeof post.excerpt]?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Blog İdarəetmə
          </h1>
          <p className="text-gray-600 dark:text-gray-100">
            Blog yazılarını əlavə edin, redaktə edin və görünüş ayarlarını idarə edin
          </p>
        </div>

        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'list'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-100 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FaEdit className="inline mr-2" />
            Blog Yazıları
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'appearance'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-100 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <FaPalette className="inline mr-2" />
            Görünüş Ayarları
          </button>
        </div>

        {activeTab === 'list' && (
          <div>
            {!editingPost ? (
              <>

                <div className="flex gap-4 mb-6">
                  <div className="flex-1 relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 dark:text-gray-300" />
                    <input
                      type="text"
                      placeholder="Axtar..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                  <button
                    onClick={handleNewPost}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <FaPlus /> Yeni Blog Yazısı
                  </button>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 dark:text-gray-50 uppercase tracking-wider">
                          Başlıq
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 dark:text-gray-50 uppercase tracking-wider">
                          Kateqoriya
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 dark:text-gray-50 uppercase tracking-wider">
                          Tarix
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 dark:text-gray-50 uppercase tracking-wider">
                          Xüsusi
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 dark:text-gray-50 uppercase tracking-wider">
                          Əməliyyatlar
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredPosts.map((post) => (
                        <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {post.title[locale as keyof typeof post.title]}
                            </div>
                            <div className="text-sm text-gray-700 dark:text-gray-300 dark:text-gray-100 line-clamp-1">
                              {post.excerpt[locale as keyof typeof post.excerpt]}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                            {post.category}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 dark:text-gray-100">
                            {new Date(post.publishedAt).toLocaleDateString('az')}
                          </td>
                          <td className="px-6 py-4">
                            {post.featured && (
                              <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded">
                                Xüsusi
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right text-sm font-medium">
                            <button
                              onClick={() => window.open(`/${locale}/blog/${post.slug[locale as keyof typeof post.slug]}`, '_blank')}
                              className="text-blue-600 hover:text-blue-900 dark:text-blue-400 mr-3"
                            >
                              <FaEye className="inline" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingPost(post);
                                setIsNewPost(false);
                              }}
                              className="text-green-600 hover:text-green-900 dark:text-green-400 mr-3"
                            >
                              <FaEdit className="inline" />
                            </button>
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="text-red-600 hover:text-red-900 dark:text-red-400"
                            >
                              <FaTrash className="inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {isNewPost ? 'Yeni Blog Yazısı' : 'Blog Yazısını Redaktə Et'}
                  </h2>
                  <button
                    onClick={() => {
                      setEditingPost(null);
                      setIsNewPost(false);
                    }}
                    className="text-gray-600 hover:text-gray-900 dark:text-gray-100"
                  >
                    <FaTimes size={24} />
                  </button>
                </div>

                <div className="space-y-6">

                  <div className="border-b border-gray-200 dark:border-gray-700">
                    <div className="flex gap-4">
                      {(['az', 'en', 'ru'] as const).map((lang) => (
                        <button
                          key={lang}
                          className="px-4 py-2 font-medium text-sm border-b-2 border-blue-600"
                        >
                          {lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(['az', 'en', 'ru'] as const).map((lang) => (
                    <div key={`title-${lang}`}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        Başlıq ({lang.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={editingPost.title[lang]}
                        onChange={(e) => setEditingPost({
                          ...editingPost,
                          title: { ...editingPost.title, [lang]: e.target.value }
                        })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ))}

                  {(['az', 'en', 'ru'] as const).map((lang) => (
                    <div key={`slug-${lang}`}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        URL Slug ({lang.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={editingPost.slug[lang]}
                        onChange={(e) => setEditingPost({
                          ...editingPost,
                          slug: { ...editingPost.slug, [lang]: e.target.value }
                        })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        placeholder="example-blog-post"
                      />
                    </div>
                  ))}

                  {(['az', 'en', 'ru'] as const).map((lang) => (
                    <div key={`excerpt-${lang}`}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        Qısa Məzmun ({lang.toUpperCase()})
                      </label>
                      <textarea
                        value={editingPost.excerpt[lang]}
                        onChange={(e) => setEditingPost({
                          ...editingPost,
                          excerpt: { ...editingPost.excerpt, [lang]: e.target.value }
                        })}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ))}

                  {(['az', 'en', 'ru'] as const).map((lang) => (
                    <div key={`body-${lang}`}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        Məzmun ({lang.toUpperCase()})
                      </label>
                      <textarea
                        value={editingPost.body[lang]}
                        onChange={(e) => setEditingPost({
                          ...editingPost,
                          body: { ...editingPost.body, [lang]: e.target.value }
                        })}
                        rows={10}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono"
                        placeholder="HTML formatında yazın..."
                      />
                    </div>
                  ))}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Şəkil URL
                    </label>
                    <input
                      type="text"
                      value={editingPost.coverImage}
                      onChange={(e) => setEditingPost({ ...editingPost, coverImage: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="/images/blog/post-1.jpg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        Kateqoriya
                      </label>
                      <input
                        type="text"
                        value={editingPost.category}
                        onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        Oxuma Vaxtı (dəqiqə)
                      </label>
                      <input
                        type="number"
                        value={editingPost.readTime}
                        onChange={(e) => setEditingPost({ ...editingPost, readTime: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Teqlər (vergüllə ayırın)
                    </label>
                    <input
                      type="text"
                      value={editingPost.tags.join(', ')}
                      onChange={(e) => setEditingPost({
                        ...editingPost,
                        tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Next.js, React, TypeScript"
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={editingPost.featured}
                      onChange={(e) => setEditingPost({ ...editingPost, featured: e.target.checked })}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label className="ml-2 text-sm text-gray-700 dark:text-gray-50">
                      Xüsusi yazı (Featured)
                    </label>
                  </div>

                  {(['az', 'en', 'ru'] as const).map((lang) => (
                    <div key={`meta-title-${lang}`}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        SEO Başlıq ({lang.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={editingPost.seo?.metaTitle?.[lang] || ''}
                        onChange={(e) => setEditingPost({
                          ...editingPost,
                          seo: {
                            ...editingPost.seo,
                            metaTitle: { ...editingPost.seo?.metaTitle, [lang]: e.target.value }
                          }
                        })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ))}

                  {(['az', 'en', 'ru'] as const).map((lang) => (
                    <div key={`meta-desc-${lang}`}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                        SEO Təsvir ({lang.toUpperCase()})
                      </label>
                      <textarea
                        value={editingPost.seo?.metaDescription?.[lang] || ''}
                        onChange={(e) => setEditingPost({
                          ...editingPost,
                          seo: {
                            ...editingPost.seo,
                            metaDescription: { ...editingPost.seo?.metaDescription, [lang]: e.target.value }
                          }
                        })}
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  ))}

                  <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => {
                        setEditingPost(null);
                        setIsNewPost(false);
                      }}
                      className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-50 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Ləğv et
                    </button>
                    <button
                      onClick={handleSavePost}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <FaSave /> Saxla
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Görünüş Ayarları
            </h2>

            <div className="space-y-6">

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Başlıq Şrifti
                </h3>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Şrift
                    </label>
                    <input
                      type="text"
                      value={appearance.titleFont.family}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        titleFont: { ...appearance.titleFont, family: e.target.value }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Ölçü (px)
                    </label>
                    <input
                      type="number"
                      value={appearance.titleFont.size}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        titleFont: { ...appearance.titleFont, size: parseInt(e.target.value) }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Qalınlıq
                    </label>
                    <input
                      type="text"
                      value={appearance.titleFont.weight}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        titleFont: { ...appearance.titleFont, weight: e.target.value }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Rəng
                    </label>
                    <input
                      type="color"
                      value={appearance.titleFont.color}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        titleFont: { ...appearance.titleFont, color: e.target.value }
                      })}
                      className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Məzmun Şrifti
                </h3>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Şrift
                    </label>
                    <input
                      type="text"
                      value={appearance.contentFont.family}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        contentFont: { ...appearance.contentFont, family: e.target.value }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Ölçü (px)
                    </label>
                    <input
                      type="number"
                      value={appearance.contentFont.size}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        contentFont: { ...appearance.contentFont, size: parseInt(e.target.value) }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Qalınlıq
                    </label>
                    <input
                      type="text"
                      value={appearance.contentFont.weight}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        contentFont: { ...appearance.contentFont, weight: e.target.value }
                      })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Rəng
                    </label>
                    <input
                      type="color"
                      value={appearance.contentFont.color}
                      onChange={(e) => setAppearance({
                        ...appearance,
                        contentFont: { ...appearance.contentFont, color: e.target.value }
                      })}
                      className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Rənglər
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Accent Rəng
                    </label>
                    <input
                      type="color"
                      value={appearance.accentColor}
                      onChange={(e) => setAppearance({ ...appearance, accentColor: e.target.value })}
                      className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Arxa Fon
                    </label>
                    <input
                      type="color"
                      value={appearance.backgroundColor}
                      onChange={(e) => setAppearance({ ...appearance, backgroundColor: e.target.value })}
                      className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-50 mb-2">
                      Kart Fonu
                    </label>
                    <input
                      type="color"
                      value={appearance.cardBackground}
                      onChange={(e) => setAppearance({ ...appearance, cardBackground: e.target.value })}
                      className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleSaveAppearance}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <FaSave /> Saxla
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
