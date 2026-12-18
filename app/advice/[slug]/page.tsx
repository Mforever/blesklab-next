// app/advice/[slug]/page.tsx
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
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

function withVideoParams(url: string): string {
  if (!url) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}autoplay=0&loop=1&rel=0&showinfo=0`;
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
    <div className="min-h-screen bg-bg-primary pt-24 sm:pt-32 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-custom max-w-4xl">
        <nav className="text-sm text-text-secondary/60 mb-6" aria-label="Хлебные крошки">
          <Link href="/advice" className="hover:text-accent transition-colors">
            Советы экспертов
          </Link>
          <span className="mx-2">/</span>
          <span className="text-text-secondary">{article.title}</span>
        </nav>

        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="bg-accent/20 text-accent text-xs px-3 py-1 rounded-full">
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
            <span className="text-text-secondary/40 text-xs">{article.date}</span>
            <span className="text-text-secondary/40 text-xs flex items-center gap-1">
              ⏱ {article.readTime} мин чтения
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-balance">
            {article.title}
          </h1>
          <p className="text-text-secondary text-base sm:text-lg">{article.description}</p>
        </div>

        {article.cover.src && (
          <div className="mb-8 rounded-xl overflow-hidden shadow-lg">
            <img
              src={article.cover.src}
              alt={article.cover.alt || article.title}
              className="w-full h-auto"
              loading="lazy"
            />
          </div>
        )}

        {articleVideo && (
          <div className="mb-8">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={withVideoParams(articleVideo)}
                className="absolute top-0 left-0 w-full h-full"
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                frameBorder="0"
                allowFullScreen
                title={article.title}
              />
            </div>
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
