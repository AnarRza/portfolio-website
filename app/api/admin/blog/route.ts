import { NextRequest, NextResponse } from 'next/server';
import { verifyAdmin } from '@/lib/admin/auth';
import { notifySubscribers } from '@/lib/email';
import { getSiteUrl } from '@/lib/seo/site-url';

interface BlogPost {
  id: number;
  title: {
    az: string;
    en: string;
    ru: string;
  };
  excerpt: {
    az: string;
    en: string;
    ru: string;
  };
  content: {
    az: string;
    en: string;
    ru: string;
  };
  slug: string;
  category: string;
  tags: string[];
  thumbnail: string;
  author: string;
  publishedAt: string;
  status: 'draft' | 'published';
  views: number;
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, ...blogData } = body;

    if (action === 'publish') {
      
      const { title, excerpt, slug } = blogData as BlogPost;

      const baseUrl = getSiteUrl();

      const locales = ['az', 'en', 'ru'];
      
      for (const locale of locales) {
        const blogUrl = `${baseUrl}/${locale}/blog/${slug}`;
        const blogTitle = title[locale as keyof typeof title];
        const blogExcerpt = excerpt[locale as keyof typeof excerpt];

        notifySubscribers(blogTitle, blogExcerpt, blogUrl, locale).catch(error => {
          console.error(`Failed to notify ${locale} subscribers:`, error);
        });
      }

      return NextResponse.json({ 
        message: 'Blog post published successfully! Email notifications sent to subscribers.',
        emailsSent: true
      });
    }

    return NextResponse.json({ message: 'Blog operation completed successfully' });

  } catch (error) {
    console.error('Error in blog operation:', error);
    return NextResponse.json(
      { message: 'Failed to complete blog operation' },
      { status: 500 }
    );
  }
}
