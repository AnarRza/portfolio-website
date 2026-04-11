import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { blogService } from '@/lib/services/blog.service'
import { absoluteUrl } from '@/lib/seo/site-url'
import {
  resolveCanonicalUrl,
  resolveOgImageUrl,
  robotsDirectivesToMetadata,
} from '@/lib/seo/metadata-utils'
import { seoService } from '@/lib/services/seo.service'

interface BlogPageProps {
  params: { locale: string }
  searchParams: { 
    page?: string
    search?: string
    category?: string
  }
}

export async function generateMetadata({ params: { locale } }: BlogPageProps): Promise<Metadata> {
  const [seo, t] = await Promise.all([
    seoService.getSeoForPage('blog', locale),
    getTranslations({ locale, namespace: 'blog' }),
  ])

  const defaultTitle = t('title')
  const defaultDescription = t('description')
  const title = seo.title.trim() ? seo.title : defaultTitle
  const description = seo.description.trim() ? seo.description : defaultDescription
  const ogImageUrl = resolveOgImageUrl(seo.ogImage, '/og-image.jpg')

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: locale === 'az' ? 'az_AZ' : locale === 'ru' ? 'ru_RU' : 'en_US',
      alternateLocale: ['az', 'en', 'ru'].filter((l) => l !== locale),
      url: absoluteUrl(`/${locale}/blog`),
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
    robots: robotsDirectivesToMetadata(seo.robots),
    alternates: {
      canonical: resolveCanonicalUrl(seo.canonical, `/${locale}/blog`),
      languages: {
        az: absoluteUrl('/az/blog'),
        en: absoluteUrl('/en/blog'),
        ru: absoluteUrl('/ru/blog'),
      },
    },
  }
}

async function getBlogData(locale: string, searchParams: BlogPageProps['searchParams']) {
  try {
    const allPosts = await blogService.listPostsForApiResponse(false)

    let filteredPosts = allPosts
    if (searchParams.search) {
      const searchLower = searchParams.search.toLowerCase()
      filteredPosts = filteredPosts.filter((post: any) => 
        post.title[locale]?.toLowerCase().includes(searchLower) ||
        post.excerpt[locale]?.toLowerCase().includes(searchLower)
      )
    }

    if (searchParams.category) {
      filteredPosts = filteredPosts.filter((post: any) => post.category === searchParams.category)
    }

    filteredPosts.sort((a: any, b: any) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )

    const featuredPosts = allPosts.filter((post: any) => post.featured)

    const page = parseInt(searchParams.page || '1')
    const postsPerPage = 9
    const start = (page - 1) * postsPerPage
    const paginatedPosts = filteredPosts.slice(start, start + postsPerPage)
    
    return {
      featuredPosts,
      posts: paginatedPosts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(filteredPosts.length / postsPerPage),
        totalPosts: filteredPosts.length,
        hasNext: page < Math.ceil(filteredPosts.length / postsPerPage),
        hasPrev: page > 1
      }
    }
  } catch {
    return {
      featuredPosts: [],
      posts: [],
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        hasNext: false,
        hasPrev: false
      }
    }
  }
}

export default async function BlogPage({ params: { locale }, searchParams }: BlogPageProps) {
  const t = await getTranslations({ locale, namespace: 'blog' })
  const data = await getBlogData(locale, searchParams)
  
  const { featuredPosts, posts } = data
  
  const getLocalizedText = (obj: any, locale: string) => {
    return obj?.[locale] || obj?.az || obj?.en || ''
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 md:pt-28 pb-12">
      <div className="container-custom">

        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {t('title')}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            {t('description')}
          </p>
        </div>

        {featuredPosts.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
              {t('featuredPosts')}
            </h2>
            <div className="grid gap-8">
              {featuredPosts.slice(0, 2).map((post: any) => (
                <Link
                  key={post.id}
                  href={`/${locale}/blog/${getLocalizedText(post.slug, locale)}`}
                  className="block"
                >
                  <article className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl overflow-hidden hover:scale-[1.02] transition-transform duration-300 cursor-pointer">
                    <div className="p-8 lg:p-12">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="px-3 py-1 rounded-full text-sm font-medium text-white bg-gradient-to-r from-yellow-400 to-orange-500">
                          Featured
                        </span>
                      </div>
                      <h3 className="text-3xl lg:text-4xl font-bold leading-tight text-gray-900 dark:text-white mb-4">
                        {getLocalizedText(post.title, locale)}
                      </h3>
                      <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                        {getLocalizedText(post.excerpt, locale)}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>By {post.author}</span>
                        <span>•</span>
                        <span>{new Date(post.publishedAt).toLocaleDateString(locale)}</span>
                        <span>•</span>
                        <span>{post.readTime} min read</span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        )}

        {posts.length > 0 ? (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
              {searchParams.search ? `${t('searchResults')}: "${searchParams.search}"` : t('allPosts')}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post: any) => (
                <Link
                  key={post.id}
                  href={`/${locale}/blog/${getLocalizedText(post.slug, locale)}`}
                  className="block"
                >
                  <article className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group cursor-pointer">
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <span>{new Date(post.publishedAt).toLocaleDateString(locale)}</span>
                        <span>•</span>
                        <span>{post.readTime} min read</span>
                      </div>
                      <h3 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {getLocalizedText(post.title, locale)}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
                        {getLocalizedText(post.excerpt, locale)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(Array.isArray(post.tags) ? post.tags : []).slice(0, 3).map((tag: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {t('noPosts')}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchParams.search ? t('noSearchResults') : t('noPostsDescription')}
            </p>
            <div className="mt-4">
              <a 
                href={`/${locale}/admin/blog`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Admin Paneldə Blog İdarə Et
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}