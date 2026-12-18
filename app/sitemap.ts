import type { MetadataRoute } from 'next';
import {
  getAllArticles,
  getAllProjects,
  getActivePromotions,
  getSiteSettings,
} from '@/lib/content/repository';

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteSettings();
  const baseUrl = site.url.replace(/\/$/, '');

  const staticPages = [
    { path: '', priority: 1.0, changeFreq: 'weekly' as const },
    { path: '/polish', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/ceramic', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/ppf', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/scratch-repair', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/pdr', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/gallery', priority: 0.8, changeFreq: 'weekly' as const },
    { path: '/promo', priority: 0.7, changeFreq: 'weekly' as const },
    { path: '/advice', priority: 0.7, changeFreq: 'weekly' as const },
    { path: '/contacts', priority: 0.6, changeFreq: 'monthly' as const },
  ];

  const articles = getAllArticles().map((article) => ({
    path: `/advice/${article.slug}`,
    priority: 0.6 as const,
    changeFreq: 'monthly' as const,
    lastModified: new Date(article.updatedAt || article.date),
  }));

  const projects = getAllProjects().map((project) => ({
    path: `/gallery/${project.slug}`,
    priority: 0.5 as const,
    changeFreq: 'monthly' as const,
    lastModified: project.updatedAt || project.date ? new Date(project.updatedAt || project.date) : new Date(),
  }));

  const promos = getActivePromotions().map((promo) => ({
    path: `/promo/${promo.slug}`,
    priority: 0.7 as const,
    changeFreq: 'weekly' as const,
    lastModified: promo.updatedAt ? new Date(promo.updatedAt) : new Date(),
  }));

  const allPages = [
    ...staticPages.map((page) => ({ ...page, lastModified: new Date() })),
    ...articles,
    ...projects,
    ...promos,
  ];

  return allPages.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: page.changeFreq,
    priority: page.priority,
  }));
}
