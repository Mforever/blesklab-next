// app/advice/[slug]/page.tsx
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleHelpful from '@/components/articles/ArticleHelpful';
import ArticleToc from '@/components/articles/ArticleToc';
import ArticleTracker from '@/components/articles/ArticleTracker';
import ReadingProgress from '@/components/articles/ReadingProgress';
import PromoBanner from '@/components/promo/PromoBanner';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import VkVideoPlayer from '@/components/ui/VkVideoPlayer';
import { prepareArticleContent } from '@/lib/content/article-content';
import {
  getActivePromotions,
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
  getSiteSettings,
} from '@/lib/content/repository';
import type { ArticleRecord } from '@/lib/content/schemas';
import { stripHtml } from '@/lib/content/sanitize';
import { parseVkVideoUrl } from '@/lib/content/vk';

export const revalidate = 1800;

const CATEGORY_LABELS: Record<string, string> = {
  ceramic: 'Керамика',
  polish: 'Полировка',
  ppf: 'Бронирование',
  headlights: 'Фары',
  hydrophobic: 'Антидождь',
  general: 'Общие советы',
};

function absoluteUrl(base: string, src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${base}${src.startsWith('/') ? '' : '/'}${src}`;
}

function formatRuDate(value: string): string {
  const raw = value.slice(0, 10);
  const date = new Date(`${raw}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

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

  const site = getSiteSettings();
  const base = site.url.replace(/\/$/, '');
  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.description;
  const articleUrl = `${base}/advice/${slug}`;
  const coverUrl = absoluteUrl(base, article.cover.src);
  const coverAlt = article.cover.alt || article.title;
  const categoryLabel = CATEGORY_LABELS[article.category] || article.category;

  return {
    title,
    description,
    keywords: article.tags.length > 0 ? article.tags : undefined,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url: articleUrl,
      siteName: site.name,
      locale: 'ru_RU',
      type: 'article',
      publishedTime: article.date,
      modifiedTime: article.updatedAt || article.date,
      authors: [article.author],
      section: categoryLabel,
      tags: article.tags.length > 0 ? article.tags : undefined,
      images: [{ url: coverUrl, width: 1200, height: 675, alt: coverAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${site.name}`,
      description,
      images: [coverUrl],
    },
  };
}

function RelatedCard({ article, index }: { article: ArticleRecord; index: number }) {
  return (
    <Reveal delay={index * 0.06} className="h-full">
      <Link
        href={`/advice/${article.slug}`}
        className="group card-base card-interactive block h-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
      >
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={article.cover.src}
            alt={article.cover.alt || article.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute left-3 top-3 z-10">
            <span className="rounded-full bg-accent/90 px-2.5 py-1 text-xs font-semibold text-bg-primary">
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
          </div>
        </div>
        <div className="relative z-10 -mt-px bg-bg-element p-5">
          <div className="mb-2 flex items-center gap-3 text-xs text-text-secondary/50">
            <span>{formatRuDate(article.date)}</span>
            <span className="flex items-center gap-1">
              <Icon name="FaClockIcon" className="h-3 w-3" />
              {article.readTime} мин
            </span>
          </div>
          <h3 className="mb-2 line-clamp-2 text-base font-bold transition-colors group-hover:text-accent">
            {article.title}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
            {article.description}
          </p>
        </div>
      </Link>
    </Reveal>
  );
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
  const base = site.url.replace(/\/$/, '');
  const { html: bodyHtml, toc } = prepareArticleContent(article.body);
  const articleVideo = article.video ? parseVkVideoUrl(article.video)?.embedUrl : null;
  const related = getRelatedArticles(article, 3);
  const articleUrl = `${base}/advice/${slug}`;
  const coverUrl = absoluteUrl(base, article.cover.src);
  const coverAlt = article.cover.alt || article.title;
  const categoryLabel = CATEGORY_LABELS[article.category] || article.category;
  const summary = article.summary ?? [];
  const faq = article.faq ?? [];
  const tags = article.tags ?? [];
  const prettyDate = formatRuDate(article.date);
  const updatedDate = article.updatedAt ? article.updatedAt.slice(0, 10) : '';
  const showUpdated = Boolean(updatedDate) && updatedDate !== article.date;
  const wordCount = stripHtml(bodyHtml).split(/\s+/).filter(Boolean).length;

  const authorIsOrganization = /лаборатория/i.test(article.author);
  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      image: [coverUrl],
      datePublished: article.date,
      dateModified: article.updatedAt || article.date,
      author: authorIsOrganization
        ? { '@type': 'Organization', name: article.author, url: base }
        : { '@type': 'Person', name: article.author },
      publisher: {
        '@type': 'Organization',
        name: site.name,
        url: base,
        logo: {
          '@type': 'ImageObject',
          url: `${base}/images/logo/logo.svg`,
        },
      },
      mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
      url: articleUrl,
      inLanguage: 'ru-RU',
      articleSection: categoryLabel,
      keywords: tags.length > 0 ? tags.join(', ') : undefined,
      wordCount: wordCount > 0 ? wordCount : undefined,
      timeRequired: `PT${article.readTime}M`,
      isAccessibleForFree: true,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Главная', item: base },
        { '@type': 'ListItem', position: 2, name: 'Советы экспертов', item: `${base}/advice` },
        { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
      ],
    },
  ];

  if (faq.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  return (
    <div className="page-shell">
      <ReadingProgress />
      <ArticleTracker slug={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="container-custom">
        <Breadcrumbs items={[{ label: 'Советы экспертов', href: '/advice' }, { label: article.title }]} />

        <article>
          <header className="mx-auto max-w-5xl">
            <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-text-secondary/60">
              <span className="rounded-full bg-accent/15 px-3 py-1 font-medium text-accent">
                {categoryLabel}
              </span>
              <time dateTime={article.date}>{prettyDate}</time>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/20" />
              <span className="flex items-center gap-1.5">
                <Icon name="FaClockIcon" className="h-3 w-3" />
                {article.readTime} мин чтения
              </span>
              {showUpdated && (
                <>
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/20" />
                  <span>Обновлено {formatRuDate(updatedDate)}</span>
                </>
              )}
            </div>

            <h1 className="mb-4 text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]">
              {article.title}
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-text-secondary sm:text-lg">
              {article.description}
            </p>

            <div className="mt-6 flex items-center gap-2.5 text-sm text-text-secondary">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-xs font-semibold text-accent">
                {article.author.trim().charAt(0).toUpperCase() || 'Л'}
              </span>
              <span>
                <span className="text-text-primary">{article.author}</span>
                <span className="text-text-secondary/50"> · {site.addressCity}</span>
              </span>
            </div>
          </header>

          {article.cover.src && (
            <div className="card-base mx-auto mt-8 max-w-5xl overflow-hidden">
              <div className="relative aspect-video w-full bg-bg-element">
                <Image
                  src={article.cover.src}
                  alt={coverAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  priority
                />
              </div>
            </div>
          )}

          {articleVideo && (
            <div className="card-base mx-auto mt-6 max-w-5xl overflow-hidden">
              <VkVideoPlayer src={articleVideo} title={article.title} />
            </div>
          )}

          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div className="min-w-0">
              <ArticleToc items={toc} variant="mobile" />

              {summary.length > 0 && (
                <section
                  className="mb-8 rounded-2xl border border-accent/20 bg-accent/[0.06] p-5 sm:p-6"
                  aria-labelledby="article-summary-heading"
                >
                  <h2
                    id="article-summary-heading"
                    className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-accent"
                  >
                    Коротко о главном
                  </h2>
                  <ul className="space-y-2.5">
                    {summary.map((item, index) => (
                      <li key={index} className="flex gap-2.5 text-sm leading-relaxed text-text-primary/90">
                        <span className="mt-[0.5rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div
                className="advice-content"
                data-article-content
                dangerouslySetInnerHTML={{ __html: bodyHtml }}
              />

              {faq.length > 0 && (
                <section className="mt-12 border-t border-white/10 pt-8" aria-labelledby="article-faq-heading">
                  <h2 id="article-faq-heading" className="mb-5 text-xl font-bold tracking-tight sm:text-2xl">
                    Частые вопросы
                  </h2>
                  <div className="space-y-3">
                    {faq.map((item, index) => (
                      <div key={index} className="rounded-xl border border-white/10 bg-bg-element/60 p-4 sm:p-5">
                        <h3 className="mb-2 text-base font-semibold leading-snug text-text-primary">
                          {item.question}
                        </h3>
                        <p className="text-sm leading-relaxed text-text-secondary">{item.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {tags.length > 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-text-secondary/50">Теги:</span>
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-bg-element px-3 py-1 text-xs text-text-secondary"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <ArticleHelpful slug={slug} />
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-bg-element/60 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-sm font-semibold text-accent">
                  {article.author.trim().charAt(0).toUpperCase() || 'Л'}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-text-primary">{article.author}</div>
                  <div className="text-xs text-text-secondary">
                    Детейлинг-студия «{site.name}», {site.addressCity}
                  </div>
                </div>
              </div>
            </div>

            <aside className="hidden lg:block">
              <ArticleToc items={toc} variant="desktop" />
            </aside>
          </div>
        </article>

        {related.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl border-t border-white/10 pt-10" aria-labelledby="related-articles-heading">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <h2 id="related-articles-heading" className="text-2xl font-bold tracking-tight">
                Читайте также
              </h2>
              <Link
                href="/advice"
                className="inline-flex items-center gap-2 rounded text-sm font-medium text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
              >
                Все советы
                <Icon name="FaArrowRight" className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
              {related.map((item, index) => (
                <RelatedCard key={item.slug} article={item} index={index} />
              ))}
            </div>
          </section>
        )}

        {promos.length > 0 && (
          <div className="mx-auto mt-12 max-w-5xl">
            <PromoBanner promotions={promos} />
          </div>
        )}
      </div>
    </div>
  );
}
