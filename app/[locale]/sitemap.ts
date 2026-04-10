import { MetadataRoute } from 'next';
import { locales } from '@/i18n';
import { getSiteUrl } from '@/lib/seo/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();

  const routes = ['', '/about', '/projects', '/contact'];
  const priorities: Record<string, number> = {
    '': 1,
    '/about': 0.8,
    '/projects': 0.9,
    '/contact': 0.7,
  };

  const changeFrequencies: Record<string, 'monthly' | 'weekly' | 'yearly'> = {
    '': 'monthly',
    '/about': 'monthly',
    '/projects': 'weekly',
    '/contact': 'yearly',
  };

  const sitemapEntries: MetadataRoute.Sitemap = [];

  locales.forEach((locale) => {
    routes.forEach((route) => {
      sitemapEntries.push({
        url: `${baseUrl}/${locale}${route}`,
        lastModified: new Date(),
        changeFrequency: changeFrequencies[route],
        priority: priorities[route],
      });
    });
  });

  return sitemapEntries;
}

