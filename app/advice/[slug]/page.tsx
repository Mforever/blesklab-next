// app/advice/[slug]/page.tsx
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import ArticleRating from '@/components/ui/ArticleRating';
import PromoBanner from '@/components/promo/PromoBanner';
import { getActivePromotions, getAllArticles, getArticleBySlug, getSiteSettings } from '@/lib/content/repository';
import { sanitizeArticleHtml } from '@/lib/content/sanitize';
import { parseVkVideoUrl } from '@/lib/content/vk';

const CATEGORY_LABELS: Record<string, string> = {
  ceramic: 'Керамика',
  polish: 'Полировка',
  ppf: 'Бронирование',
  headlights: 'Фары',
  general: 'Общие советы',
};

export async function generateStaticParams() {
  return getAllArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return { title: 'Статья не найдена' };
  }

  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.description;

  return {
    title,
    description,
    alternates: {
      canonical: `https://blesklab.ru/advice/${slug}`,
    },
    openGraph: {
      title: `${title} | Лаборатория блеска`,
      description,
      type: 'article',
      publishedTime: article.date,
      authors: [article.author],
      images: [{ url: article.cover.src, width: 1200, height: 675, alt: article.cover.alt || article.title }],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  const promos = getActivePromotions();

  if (!article) {
    notFound();
  }

  const site = getSiteSettings();
  const sanitizedBody = sanitizeArticleHtml(article.body);
  const articleVideo = article.video ? parseVkVideoUrl(article.video)?.embedUrl : null;
  const articleUrl = `${site.url}/advice/${slug}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      image: [`${site.url}${article.cover.src.startsWith('/') ? article.cover.src : `/${article.cover.src}`}`],
      datePublished: article.date,
      dateModified: article.updatedAt || article.date,
      author: { '@type': 'Person', name: article.author },
      publisher: { '@type': 'Organization', name: site.name, url: site.url },
      mainEntityOfPage: articleUrl,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Главная', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'Советы экспертов', item: `${site.url}/advice` },
        { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
      ],
    },
  ];

  return (
    <div className="page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-custom mx-auto max-w-4xl">
        <Breadcrumbs items={[{ label: 'Советы экспертов', href: '/advice' }, { label: article.title }]} />

        <div className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-accent/20 px-3 py-1 text-xs text-accent">
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
            <span className="text-xs text-text-secondary/50">{article.date}</span>
            <span className="flex items-center gap-1 text-xs text-text-secondary/50">
              ⏱ {article.readTime} мин чтения
            </span>
          </div>
          <h1 className="mb-4 text-balance text-2xl font-bold leading-tight tracking-tight sm:text-3xl md:text-4xl lg:text-5xl">
            {article.title}
          </h1>
          <p className="text-base leading-relaxed text-text-secondary sm:text-lg">{article.description}</p>
        </div>

        {article.cover.src && (
          <div className="card-base mb-8 overflow-hidden">
            <Image
              src={article.cover.src}
              alt={article.cover.alt || article.title}
              width={1200}
              height={675}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 896px"
              priority
            />
          </div>
        )}

        {articleVideo && (
          <div className="card-base mb-8 overflow-hidden">
            <VkVideoPlayer
              src={articleVideo}
              className="rounded-2xl"
              title={article.title}
            />
          </div>
        )}

        <div
          className="advice-content"
          dangerouslySetInnerHTML={{ __html: sanitizedBody }}
        />

        <ArticleRating slug={slug} />

        {promos.length > 0 && (
          <div className="mt-8">
            <PromoBanner promotions={promos} />
          </div>
        )}
      </div>
    </div>
  );
}
