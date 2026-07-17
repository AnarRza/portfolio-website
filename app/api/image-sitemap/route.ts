import { NextResponse } from 'next/server';
import { getSiteUrl } from '@/lib/seo/site-url';
import { configService } from '@/lib/services/config.service';
import { prisma } from '@/lib/db/prisma';

export async function GET() {
  try {
    const baseUrl = getSiteUrl();
    const images: Array<{url: string, title?: string, caption?: string}> = [];

    try {
      const slider = await configService.getConfigValue("hero.slider") as any[];
      slider?.forEach((img: any) => {
        if (img.src) {
          images.push({
            url: img.src.startsWith('http') ? img.src : `${baseUrl}${img.src}`,
            title: img.alt || img.title || 'Portfolio Image',
            caption: img.description
          });
        }
      });
    } catch {}

    try {
      const caseStudies = await prisma.caseStudy.findMany({
        where: { status: 'PUBLISHED' },
        select: { coverImage: true, titleAz: true, summaryAz: true }
      });
      caseStudies.forEach((cs) => {
        if (cs.coverImage) {
          images.push({
            url: cs.coverImage.startsWith('http') ? cs.coverImage : `${baseUrl}${cs.coverImage}`,
            title: cs.titleAz || 'Project Image',
            caption: cs.summaryAz
          });
        }
      });
    } catch {}

    try {
      const blogs = await prisma.blogPost.findMany({
        where: { published: true },
        select: { coverImage: true, title: true, excerpt: true }
      });
      blogs.forEach((blog) => {
        if (blog.coverImage) {
          const titleObj = blog.title as any;
          const excerptObj = blog.excerpt as any;
          images.push({
            url: blog.coverImage.startsWith('http') ? blog.coverImage : `${baseUrl}${blog.coverImage}`,
            title: titleObj?.az || 'Blog Image',
            caption: excerptObj?.az
          });
        }
      });
    } catch {}

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  ${images.map(img => `
  <url>
    <loc>${baseUrl}</loc>
    <image:image>
      <image:loc>${img.url}</image:loc>
      ${img.title ? `<image:title>${img.title}</image:title>` : ''}
      ${img.caption ? `<image:caption>${img.caption}</image:caption>` : ''}
    </image:image>
  </url>`).join('')}
</urlset>`;

    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600'
      }
    });
  } catch (error) {
    console.error('Error generating image sitemap:', error);
    return NextResponse.json({ error: 'Failed to generate image sitemap' }, { status: 500 });
  }
}

