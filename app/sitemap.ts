// app/sitemap.ts
import type { MetadataRoute } from 'next';
import { getAllArticles } from '@/lib/mdx';
import projectsData from '@/data/gallery/projects.json';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://blesklab.ru';

  const staticPages = [
    { path: '', priority: 1.0, changeFreq: 'weekly' as const },
    { path: '/polish', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/ceramic', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/ppf', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/scratch-repair', priority: 0.9, changeFreq: 'monthly' as const },
    { path: '/gallery', priority: 0.8, changeFreq: 'weekly' as const },
    { path: '/advice', priority: 0.7, changeFreq: 'weekly' as const },
    { path: '/contacts', priority: 0.6, changeFreq: 'monthly' as const },
    { path: '/privacy', priority: 0.3, changeFreq: 'yearly' as const },
  ];

  const articles = getAllArticles().map((article) => ({
    path: `/advice/${article.slug}`,
    priority: 0.6 as const,
    changeFreq: 'monthly' as const,
    lastModified: new Date(article.date),
  }));

  const projects = (projectsData as { slug: string }[]).map((project) => ({
    path: `/gallery/${project.slug}`,
    priority: 0.5 as const,
    changeFreq: 'monthly' as const,
    lastModified: new Date(),
  }));

  const allPages = [
    ...staticPages.map((page) => ({ ...page, lastModified: new Date() })),
    ...articles,
    ...projects,
  ];

  return allPages.map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: page.lastModified,
    changeFrequency: page.changeFreq,
    priority: page.priority,
  }));
}