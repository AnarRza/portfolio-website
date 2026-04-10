import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import BlogPostContent from '@/components/blog/BlogPostContent';
import { getSiteUrl } from '@/lib/seo/site-url';

interface BlogPostPageProps {
  params: { locale: string; slug: string };
}

async function getPost(slug: string, locale: string) {
  try {
    const baseUrl = getSiteUrl();
    const res = await fetch(`${baseUrl}/api/blog/posts`, { cache: 'no-store' });
    if (!res.ok) return null;
    
    const posts = await res.json();
    return posts.find((post: any) => post.slug[locale] === slug);
  } catch (error) {
    console.error('Failed to fetch post:', error);
    return null;
  }
}

export async function generateMetadata({ params: { locale, slug } }: BlogPostPageProps): Promise<Metadata> {
  const post = await getPost(slug, locale);
  
  if (!post) {
    return {
      title: 'Post Not Found',
      description: 'The requested blog post was not found.'
    };
  }

  const title = post.seo?.metaTitle?.[locale] || post.title[locale];
  const description = post.seo?.metaDescription?.[locale] || post.excerpt[locale];

  return {
    title,
    description,
    keywords: post.seo?.keywords?.join(', '),
    authors: [{ name: post.author }],
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      images: [
        {
          url: post.coverImage,
          width: 1200,
          height: 630,
          alt: title
        }
      ],
      locale: locale,
      alternateLocale: ['az', 'en', 'ru'].filter(l => l !== locale)
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [post.coverImage]
    },
    alternates: {
      canonical: `/${locale}/blog/${slug}`,
      languages: {
        'az': `/az/blog/${post.slug.az}`,
        'en': `/en/blog/${post.slug.en}`,
        'ru': `/ru/blog/${post.slug.ru}`
      }
    }
  };
}

export default async function BlogPostPage({ params: { locale, slug } }: BlogPostPageProps) {
  const post = await getPost(slug, locale);
  
  if (!post) {
    notFound();
  }

  return <BlogPostContent post={post} locale={locale} />;
}
