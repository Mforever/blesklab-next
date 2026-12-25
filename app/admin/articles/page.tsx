'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  deleteCollectionItem,
  getAdminArticleStats,
  listCollection,
  sendArticleAnalyticsReportRequest,
} from '@/lib/admin/client';
import { PageHeader, Panel, Notice, btnPrimary, btnDanger, btnSecondary, inputClass } from '@/components/admin/ui';
import type { ArticleRecord } from '@/lib/content/schemas';
import type { ArticleStatsSummary } from '@/lib/content/article-stats';

const CATEGORY_LABELS: Record<string, string> = {
  ceramic: 'Керамика',
  polish: 'Полировка',
  ppf: 'Бронирование',
  headlights: 'Фары',
  hydrophobic: 'Антидождь',
  general: 'Общее',
};

type SortMode = 'popular' | 'views' | 'helpful' | 'date';

const numberFormat = new Intl.NumberFormat('ru-RU');

export default function AdminArticlesPage() {
  const [items, setItems] = useState<ArticleRecord[]>([]);
  const [stats, setStats] = useState<Record<string, ArticleStatsSummary>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reportBusy, setReportBusy] = useState<'last30' | 'month' | null>(null);
  const [reportMessage, setReportMessage] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const fetchData = useCallback(async () => {
    const [data, statsResponse] = await Promise.all([
      listCollection<ArticleRecord>('articles'),
      getAdminArticleStats().catch(() => null),
    ]);
    return { data, statsResponse };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data, statsResponse } = await fetchData();
      setItems(data);
      setStats(statsResponse?.items ?? {});
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, statsResponse } = await fetchData();
        if (!active) return;
        setItems(data);
        setStats(statsResponse?.items ?? {});
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchData]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = !q
      ? items
      : items.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.slug.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q)
        );

    const byDate = (a: ArticleRecord, b: ArticleRecord) =>
      (b.date || '').localeCompare(a.date || '') || (a.order ?? 0) - (b.order ?? 0);

    return [...list].sort((a, b) => {
      const sa = stats[a.slug];
      const sb = stats[b.slug];
      if (sortMode === 'popular') {
        return (
          (sb?.views30 ?? 0) - (sa?.views30 ?? 0) ||
          (sb?.viewsTotal ?? 0) - (sa?.viewsTotal ?? 0) ||
          byDate(a, b)
        );
      }
      if (sortMode === 'views') {
        return (sb?.viewsTotal ?? 0) - (sa?.viewsTotal ?? 0) || byDate(a, b);
      }
      if (sortMode === 'helpful') {
        return (
          (sb?.helpfulPercent ?? -1) - (sa?.helpfulPercent ?? -1) ||
          (sb?.votes ?? 0) - (sa?.votes ?? 0) ||
          (sb?.views30 ?? 0) - (sa?.views30 ?? 0) ||
          byDate(a, b)
        );
      }
      return byDate(a, b);
    });
  }, [items, query, stats, sortMode]);

  const handleDelete = async (item: ArticleRecord) => {
    if (!window.confirm(`Удалить статью «${item.title}»? Это действие нельзя отменить.`)) return;
    setDeletingId(item.id);
    setError('');
    try {
      await deleteCollectionItem('articles', item.id);
      setItems((prev) => prev.filter((a) => a.id !== item.id));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendReport = async (kind: 'last30' | 'month') => {
    if (reportBusy) return;
    if (kind === 'month' && !window.confirm('Отправить отчёт за прошлый календарный месяц в MAX?')) return;
    setReportBusy(kind);
    setReportMessage(null);
    try {
      const result = await sendArticleAnalyticsReportRequest(kind, kind === 'month');
      setReportMessage({ type: result.sent ? 'success' : 'info', text: result.message });
      if (result.sent) {
        const refreshed = await getAdminArticleStats().catch(() => null);
        if (refreshed) setStats(refreshed.items ?? {});
      }
    } catch (e) {
      setReportMessage({ type: 'error', text: (e as Error).message });
    } finally {
      setReportBusy(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Статьи"
        subtitle="Полезные советы, аналитика и материалы блога"
        actions={
          <>
            <button
              type="button"
              className={btnSecondary}
              onClick={() => void handleSendReport('last30')}
              disabled={reportBusy !== null}
              title="Отправить сводку по просмотрам и оценкам за последние 30 дней в MAX"
            >
              {reportBusy === 'last30' ? 'Отправка...' : 'В MAX за 30 дней'}
            </button>
            <button
              type="button"
              className={btnSecondary}
              onClick={() => void handleSendReport('month')}
              disabled={reportBusy !== null}
              title="Отправить сводку за прошлый календарный месяц в MAX"
            >
              {reportBusy === 'month' ? 'Отправка...' : 'В MAX за месяц'}
            </button>
            <Link href="/admin/articles/new" className={btnPrimary}>
              + Новая статья
            </Link>
          </>
        }
      />

      {error && (
        <div className="mb-4">
          <Notice type="error">{error}</Notice>
        </div>
      )}
      {reportMessage && (
        <div className="mb-4">
          <Notice type={reportMessage.type}>{reportMessage.text}</Notice>
        </div>
      )}

      <Panel>
        <div className="mb-3 flex flex-col sm:flex-row gap-2">
          <input
            className={`${inputClass} flex-1`}
            placeholder="Поиск по названию или slug..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Сортировка статей"
            className={`${inputClass} sm:w-auto sm:min-w-[220px]`}
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
          >
            <option value="popular">По популярности (30 дней)</option>
            <option value="views">По просмотрам всего</option>
            <option value="helpful">По полезности</option>
            <option value="date">По дате</option>
          </select>
          <button type="button" className={`${btnSecondary} shrink-0`} onClick={() => void refresh()} disabled={loading}>
            Обновить
          </button>
        </div>
        <p className="mb-4 text-[11px] text-text-secondary/50">
          Просмотр засчитывается после 10 секунд на странице или 40% прокрутки. Отчёт за прошлый месяц
          автоматически уходит в MAX раз в месяц при первом заходе на сайт или в админку.
        </p>

        {loading ? (
          <p className="text-text-secondary text-sm">Загрузка...</p>
        ) : filtered.length === 0 ? (
          <p className="text-text-secondary text-sm">Статей не найдено.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full min-w-[1080px] text-sm">
              <thead>
                <tr className="text-left text-xs text-text-secondary/60 uppercase tracking-wider border-b border-white/10">
                  <th className="py-2 px-3 font-medium">Название</th>
                  <th className="py-2 px-3 font-medium">Категория</th>
                  <th className="py-2 px-3 font-medium">
                    Просмотры
                    <span className="block normal-case tracking-normal text-[10px] text-text-secondary/40">30 дней / всего</span>
                  </th>
                  <th className="py-2 px-3 font-medium">Полезность</th>
                  <th className="py-2 px-3 font-medium">Дочитываемость</th>
                  <th className="py-2 px-3 font-medium">Дата</th>
                  <th className="py-2 px-3 font-medium">Статус</th>
                  <th className="py-2 px-3 font-medium text-right">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((article) => {
                  const s = stats[article.slug];
                  const hasViews = Boolean(s && s.viewsTotal > 0);
                  return (
                    <tr key={article.id} className="border-b border-white/5 last:border-0">
                      <td className="py-3 px-3">
                        <Link href={`/admin/articles/${article.id}`} className="font-medium hover:text-accent transition-colors">
                          {article.title}
                        </Link>
                        <div className="text-[11px] text-text-secondary/50">/advice/{article.slug}</div>
                      </td>
                      <td className="py-3 px-3 text-text-secondary">{CATEGORY_LABELS[article.category] || article.category}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {hasViews && s ? (
                          <>
                            <div className="font-medium text-text-primary">{numberFormat.format(s.views30)}</div>
                            <div className="text-[11px] text-text-secondary/50">всего {numberFormat.format(s.viewsTotal)}</div>
                          </>
                        ) : (
                          <span className="text-text-secondary/40">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {s && s.votes > 0 ? (
                          <>
                            <div className="font-medium text-accent">{s.helpfulPercent}%</div>
                            <div className="text-[11px] text-text-secondary/50">
                              {s.up} да · {s.down} нет
                            </div>
                          </>
                        ) : (
                          <span className="text-text-secondary/40">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {hasViews && s && s.finishRatePercent !== null ? (
                          <span className="text-text-secondary">{s.finishRatePercent}%</span>
                        ) : (
                          <span className="text-text-secondary/40">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-text-secondary whitespace-nowrap">{article.date}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block text-[11px] px-2 py-0.5 rounded-full ${article.status === 'published'
                            ? 'bg-green-500/15 text-green-400'
                            : 'bg-white/10 text-text-secondary'
                            }`}
                        >
                          {article.status === 'published' ? 'опубликована' : 'черновик'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex justify-end gap-2">
                          <Link href={`/admin/articles/${article.id}`} className={btnSecondary}>
                            Изменить
                          </Link>
                          <button
                            type="button"
                            className={btnDanger}
                            disabled={deletingId === article.id}
                            onClick={() => void handleDelete(article)}
                          >
                            {deletingId === article.id ? '...' : 'Удалить'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
