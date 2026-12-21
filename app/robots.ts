import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/lib/content/repository';

export default function robots(): MetadataRoute.Robots {
  const site = getSiteSettings();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin', '/admin/', '/privacy/'],
    },
    sitemap: `${site.url.replace(/\/$/, '')}/sitemap.xml`,
  };
}
