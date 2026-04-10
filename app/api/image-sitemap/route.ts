import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { getSiteUrl } from '@/lib/seo/site-url';

export async function GET() {
  try {
    const baseUrl = getSiteUrl();
    const images: Array<{url: string, title?: string, caption?: string}> = [];

    try {
      const sliderData = await fs.readFile(
        path.join(process.cwd(), 'data', 'slider.json'),
        'utf8'
      );
      const slider = JSON.parse(sliderData);
      slider.images?.forEach((img: any) => {
        if (img.url) {
          images.push({
            url: img.url.startsWith('http') ? img.url : `${baseUrl}${img.url}`,
            title: img.alt || 'Portfolio Image',
            caption: img.alt
          });
        }
      });
    } catch {}

    try {
      const projectsData = await fs.readFile(
        path.join(process.cwd(), 'data', 'projects.json'),
        'utf8'
      );
      const projects = JSON.parse(projectsData);
      projects.forEach((project: any) => {
        if (project.image) {
          images.push({
            url: project.image.startsWith('http') ? project.image : `${baseUrl}${project.image}`,
            title: project.title?.az || 'Project Image',
            caption: project.description?.az
          });
        }
      });
    } catch {}

    try {
      const blogData = await fs.readFile(
        path.join(process.cwd(), 'data', 'blog.json'),
        'utf8'
      );
      const blogs = JSON.parse(blogData);
      blogs.forEach((blog: any) => {
        if (blog.image) {
          images.push({
            url: blog.image.startsWith('http') ? blog.image : `${baseUrl}${blog.image}`,
            title: blog.title?.az || 'Blog Image',
            caption: blog.excerpt?.az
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

