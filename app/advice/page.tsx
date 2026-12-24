// app/advice/page.tsx
import { getArticleStatsForSlugs } from '@/lib/content/article-stats';
import { getActivePromotions, getAllArticles, getSiteSettings } from '@/lib/content/repository';
import { getSiteMedia } from '@/lib/content/site-media';
import AdvicePageClient from './AdvicePageClient';
import type { Metadata } from 'next';

export const revalidate = 1800;

export function generateMetadata(): Metadata {
  const site = getSiteSettings();
  const base = site.url.replace(/\/$/, '');
  const url = `${base}/advice`;
  const title = 'Советы по детейлингу в Омске';
  const description = `Полезные статьи от детейлинг-студии «${site.name}» в ${site.addressCity}: уход за кузовом, полировка, керамика, бронирование и реставрация.`;
  const ogImage = getSiteMedia(site.media).ogImage;
  const image = {
    url: /^https?:\/\//.test(ogImage) ? ogImage : `${base}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`,
    width: 1200,
    height: 630,
    alt: site.name,
  };

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url,
      siteName: site.name,
      locale: 'ru_RU',
      type: 'website',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${site.name}`,
      description,
      images: [image.url],
    },
  };
}

export default function AdvicePage() {
  const articles = getAllArticles();
  const promos = getActivePromotions();
  const stats = getArticleStatsForSlugs(articles.map((article) => article.slug));
  const viewCounts: Record<string, number> = {};
  for (const article of articles) {
    const views = stats[article.slug]?.viewsTotal ?? 0;
    if (views > 0) viewCounts[article.slug] = views;
  }
  return <AdvicePageClient articles={articles} promos={promos} viewCounts={viewCounts} />;
}
