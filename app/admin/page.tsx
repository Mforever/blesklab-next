'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAdminArticleStats, listCollection, triggerDeployRequest } from '@/lib/admin/client';
import { PageHeader, Panel, Notice, btnSecondary, btnPrimary } from '@/components/admin/ui';
import type {
  ArticleRecord,
  BeforeAfterItem,
  ProjectRecord,
  PromotionRecord,
  ReelRecord,
  ReviewRecord,
} from '@/lib/content/schemas';
import { isPromotionActive } from '@/lib/content/schemas';

interface Stats {
  articles: number;
  articlesDraft: number;
  projects: number;
  beforeAfter: number;
  reels: number;
  reviewsPending: number;
  reviewsApproved: number;
  promotionsActive: number;
  promotionsTotal: number;
  articleViews30: number;
  articleViewsTotal: number;
}

interface TopArticle {
  slug: string;
  title: string;
  views30: number;
  viewsTotal: number;
  helpfulPercent: number | null;
}

const numberFormat = new Intl.NumberFormat('ru-RU');

const PROMO_STATUS_LABELS: Record<string, string> = {
  draft: 'черновик',
  published: 'опубликована',
  archived: 'в архиве',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [pending, setPending] = useState<ReviewRecord[]>([]);
  const [promos, setPromos] = useState<PromotionRecord[]>([]);
  const [topArticles, setTopArticles] = useState<TopArticle[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [deployStatus, setDeployStatus] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [deploying, setDeploying] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [articles, projects, beforeAfters, reels, reviews, promotions, articleStats] = await Promise.all([
          listCollection<ArticleRecord>('articles'),
          listCollection<ProjectRecord>('projects'),
          listCollection<BeforeAfterItem>('beforeAfter'),
          listCollection<ReelRecord>('reels'),
          listCollection<ReviewRecord>('reviews'),
          listCollection<PromotionRecord>('promotions'),
          getAdminArticleStats().catch(() => null),
        ]);
        if (!active) return;
        const pendingReviews = reviews.filter((r) => r.status === 'pending');
        const totals = articleStats?.totals;
        setStats({
          articles: articles.length,
          articlesDraft: articles.filter((a) => a.status === 'draft').length,
          projects: projects.length,
          beforeAfter: beforeAfters.length,
          reels: reels.length,
          reviewsPending: pendingReviews.length,
          reviewsApproved: reviews.filter((r) => r.status === 'approved').length,
          promotionsActive: promotions.filter((p) => isPromotionActive(p)).length,
          promotionsTotal: promotions.length,
          articleViews30: totals?.views30 ?? 0,
          articleViewsTotal: totals?.viewsTotal ?? 0,
        });
        setPending(pendingReviews.slice(0, 5));
        setPromos(promotions.slice(0, 5));
        if (articleStats) {
          const list = articles
            .map((article) => {
              const item = articleStats.items[article.slug];
              return {
                slug: article.slug,
                title: article.title,
                views30: item?.views30 ?? 0,
                viewsTotal: item?.viewsTotal ?? 0,
                helpfulPercent: item?.helpfulPercent ?? null,
              };
            })
            .filter((item) => item.views30 > 0 || item.viewsTotal > 0)
            .sort(
              (a, b) =>
                b.views30 - a.views30 ||
                b.viewsTotal - a.viewsTotal ||
                a.title.localeCompare(b.title, 'ru')
            )
            .slice(0, 5);
          setTopArticles(list);
        }
      } catch (e) {
        if (active) setError((e as Error).message || 'Ошибка загрузки данных');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleDeploy = async () => {
    setDeploying(true);
    setDeployStatus(null);
    try {
      const result = await triggerDeployRequest();
      setDeployStatus({
        type: result.triggered ? 'success' : 'info',
        text: result.message,
      });
    } catch (e) {
      setDeployStatus({ type: 'error', text: (e as Error).message });
    } finally {
      setDeploying(false);
    }
  };

  const cards = stats
    ? [
      { label: 'Статьи', value: stats.articles, sub: stats.articlesDraft > 0 ? `черновиков: ${stats.articlesDraft}` : 'все опубликованы', href: '/admin/articles' },
      { label: 'Просмотры статей', value: numberFormat.format(stats.articleViews30), sub: `за 30 дней · всего ${numberFormat.format(stats.articleViewsTotal)}`, href: '/admin/articles' },
      { label: 'Кейсы в галерее', value: stats.projects, sub: 'проекты', href: '/admin/gallery' },
      { label: 'Блоки «до/после»', value: stats.beforeAfter, sub: 'на главной', href: '/admin/before-after' },
      { label: 'Короткие видео', value: stats.reels, sub: 'ролики', href: '/admin/reels' },
      { label: 'Отзывы на модерации', value: stats.reviewsPending, sub: `опубликовано: ${stats.reviewsApproved}`, href: '/admin/reviews', highlight: stats.reviewsPending > 0 },
      { label: 'Активные акции', value: stats.promotionsActive, sub: `всего: ${stats.promotionsTotal}`, href: '/admin/promotions' },
    ]
    : [];

  return (
    <div>
      <PageHeader
        title="Дашборд"
        subtitle="Управление контентом сайта Лаборатория блеска"
        actions={
          <button type="button" className={btnSecondary} onClick={handleDeploy} disabled={deploying}>
            {deploying ? 'Запуск деплоя...' : 'Задеплоить на сайт'}
          </button>
        }
      />

      {deployStatus && (
        <div className="mb-4">
          <Notice type={deployStatus.type}>{deployStatus.text}</Notice>
        </div>
      )}

      {error && (
        <div className="mb-4">
          <Notice type="error">{error}</Notice>
        </div>
      )}

      {loading ? (
        <p className="text-text-secondary text-sm">Загрузка...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {cards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className={`block rounded-xl border p-5 transition-colors hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary ${card.highlight
                  ? 'bg-accent/10 border-accent/40'
                  : 'bg-bg-element border-white/10'
                  }`}
              >
                <div className="text-xs text-text-secondary uppercase tracking-wider mb-2">{card.label}</div>
                <div className={`text-3xl font-bold ${card.highlight ? 'text-accent' : ''}`}>{card.value}</div>
                <div className="text-xs text-text-secondary/60 mt-1">{card.sub}</div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold">Отзывы на модерации</h2>
                <Link href="/admin/reviews" className="text-xs text-accent hover:underline">
                  Все отзывы →
                </Link>
              </div>
              {pending.length === 0 ? (
                <p className="text-text-secondary text-sm">Новых отзывов нет.</p>
              ) : (
                <ul className="space-y-3">
                  {pending.map((review) => (
                    <li key={review.id} className="bg-bg-secondary rounded-lg p-3">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-medium">{review.name}</span>
                        <span className="text-xs text-accent">{review.rating}/5</span>
                      </div>
                      <p className="text-text-secondary text-xs line-clamp-2">{review.text}</p>
                      <p className="text-text-secondary/40 text-[11px] mt-1">{review.date}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold">Популярные статьи</h2>
                <Link href="/admin/articles" className="text-xs text-accent hover:underline">
                  Все статьи →
                </Link>
              </div>
              {topArticles.length === 0 ? (
                <p className="text-text-secondary text-sm">
                  Статистика появится после первых просмотров статей.
                </p>
              ) : (
                <ul className="space-y-2">
                  {topArticles.map((item, index) => (
                    <li key={item.slug}>
                      <Link
                        href={`/advice/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-lg bg-bg-secondary p-3 transition-colors hover:bg-white/5"
                      >
                        <span className="min-w-0 truncate text-sm">
                          <span className="mr-2 text-text-secondary/40">{index + 1}.</span>
                          {item.title}
                        </span>
                        <span className="shrink-0 text-right text-xs text-text-secondary">
                          <span className="font-medium text-text-primary">{numberFormat.format(item.views30)}</span> за 30 дн
                          {item.helpfulPercent !== null && (
                            <span className="block text-[10px] text-accent">полезно {item.helpfulPercent}%</span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold">Акции</h2>
                <Link href="/admin/promotions" className="text-xs text-accent hover:underline">
                  Управлять →
                </Link>
              </div>
              {promos.length === 0 ? (
                <div>
                  <p className="text-text-secondary text-sm mb-3">
                    Акций пока нет. Создайте акцию — она появится в шапке, на главной и на отдельной странице.
                  </p>
                  <Link href="/admin/promotions/new" className={btnPrimary}>
                    Создать акцию
                  </Link>
                </div>
              ) : (
                <ul className="space-y-2">
                  {promos.map((promo) => (
                    <li key={promo.id}>
                      <Link
                        href={`/admin/promotions/${promo.id}`}
                        className="flex items-center justify-between gap-2 bg-bg-secondary rounded-lg p-3 hover:bg-white/5 transition-colors"
                      >
                        <span className="text-sm truncate">{promo.title}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${isPromotionActive(promo)
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-white/10 text-text-secondary'
                            }`}
                        >
                          {isPromotionActive(promo) ? 'активна' : PROMO_STATUS_LABELS[promo.status] || promo.status}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
