'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { FaExternalLinkAlt, FaEye, FaPlus, FaEdit, FaTrash } from 'react-icons/fa'
import AdminLayout from '@/components/layout/AdminLayout'

interface BlogPost {
  _id: string
  title: {
    az: string
    en: string
    ru: string
  }
  slug: {
    az: { current: string }
    en: { current: string }
    ru: { current: string }
  }
  publishedAt: string
  isDraft: boolean
  featured: boolean
  category: {
    title: {
      az: string
      en: string
      ru: string
    }
    color: string
  }
  author: {
    name: string
  }
  _createdAt: string
  _updatedAt: string
}

export default function BlogContentPage() {
  const router = useRouter()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all')

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {

      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch posts:', error)
      setLoading(false)
    }
  }

  const getLocalizedTitle = (post: BlogPost, locale: string) => {
    return post.title[locale as keyof typeof post.title] || post.title.az || 'Untitled'
  }

  const getLocalizedSlug = (post: BlogPost, locale: string) => {
    return post.slug[locale as keyof typeof post.slug]?.current || post.slug.az?.current || ''
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('az-AZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredPosts = posts.filter(post => {
    if (filter === 'published') return !post.isDraft
    if (filter === 'draft') return post.isDraft
    return true
  })

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 text-center">
          <div className="text-lg">Yüklənir...</div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="p-6">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Blog Content Management</h1>
            <p className="text-gray-600 mt-2">
              Sanity CMS ilə blog məqalələrini idarə edin
            </p>
          </div>
          <div className="flex gap-4">
            <a
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <FaExternalLinkAlt className="w-4 h-4" />
              Sanity Studio
            </a>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
              S
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                Sanity Studio
              </h3>
              <p className="text-blue-800 dark:text-blue-200 mb-4">
                Blog məqalələrinizi idarə etmək üçün Sanity Studio istifadə edin. 
                Burada məqalələr yarada, redaktə edə və nəşr edə bilərsiniz.
              </p>
              <div className="flex gap-4">
                <a
                  href="/admin"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <FaEye className="w-4 h-4" />
                  Studio-ya Daxil Ol
                </a>
                <a
                  href="/az/blog"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <FaExternalLinkAlt className="w-4 h-4" />
                  Blog Səhifəsinə Bax
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
              <FaEdit className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Content Creation</h3>
            <p className="text-gray-600 dark:text-gray-100 text-sm">
              3 dil dəstəyi ilə məqalələr yaradın və redaktə edin
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
              <FaPlus className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Rich Content</h3>
            <p className="text-gray-600 dark:text-gray-100 text-sm">
              Şəkil, video və interaktiv elementlər əlavə edin
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
              <FaEye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">SEO Optimized</h3>
            <p className="text-gray-600 dark:text-gray-100 text-sm">
              Avtomatik SEO meta məlumatları və strukturlaşdırılmış məlumat
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4">Sürətli Əməliyyatlar</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="/admin?create=post"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <FaPlus className="w-5 h-5 text-blue-600" />
              <div>
                <div className="font-medium">Yeni Məqalə</div>
                <div className="text-sm text-gray-600 dark:text-gray-100">Blog post yaradın</div>
              </div>
            </a>

            <a
              href="/admin?create=category"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <FaPlus className="w-5 h-5 text-green-600" />
              <div>
                <div className="font-medium">Yeni Kateqoriya</div>
                <div className="text-sm text-gray-600 dark:text-gray-100">Kateqoriya əlavə edin</div>
              </div>
            </a>

            <a
              href="/admin?create=tag"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <FaPlus className="w-5 h-5 text-purple-600" />
              <div>
                <div className="font-medium">Yeni Tag</div>
                <div className="text-sm text-gray-600 dark:text-gray-100">Tag əlavə edin</div>
              </div>
            </a>

            <a
              href="/admin?create=author"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <FaPlus className="w-5 h-5 text-orange-600" />
              <div>
                <div className="font-medium">Yeni Müəllif</div>
                <div className="text-sm text-gray-600 dark:text-gray-100">Müəllif əlavə edin</div>
              </div>
            </a>
          </div>
        </div>

        <div className="mt-8 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-3">
            📝 İstifadə Təlimatları
          </h3>
          <div className="text-yellow-800 dark:text-yellow-200 space-y-2">
            <p>1. "Sanity Studio-ya Daxil Ol" düyməsinə klik edin</p>
            <p>2. Sol panelində "Posts" seçin və yeni məqalə yaradın</p>
            <p>3. Məqaləni 3 dilədə (AZ/EN/RU) yazın</p>
            <p>4. Kateqoriya, tag və müəllif seçin</p>
            <p>5. "Publish" düyməsinə klik edərək nəşr edin</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
