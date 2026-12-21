'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { deleteCollectionItem, listCollection } from '@/lib/admin/client';
import { PageHeader, Panel, Notice, btnPrimary, btnDanger, btnSecondary, inputClass } from '@/components/admin/ui';
import type { ArticleRecord } from '@/lib/content/schemas';

const CATEGORY_LABELS: Record<string, string> = {
  ceramic: 'Керамика',
  polish: 'Полировка',
  ppf: 'Бронирование',
  headlights: 'Фары',
  general: 'Общее',
};

export default function AdminArticlesPage() {
  const [items, setItems] = useState<ArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listCollection<ArticleRecord>('articles');
      setItems(
        [...data].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.order ?? 0) - (b.order ?? 0))
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await listCollection<ArticleRecord>('articles');
        if (!active) return;
        setItems(
          [...data].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.order ?? 0) - (b.order ?? 0))
        );
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
    );
  }, [items, query]);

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

  return (
    <div>
      <PageHeader
        title="Статьи"
        subtitle="Полезные советы и материалы блога"
        actions={
          <Link href="/admin/articles/new" className={btnPrimary}>
            + Новая статья
          </Link>
        }
      />

      {error && (
        <div className="mb-4">
          <Notice type="error">{error}</Notice>
        </div>
      )}

      <Panel>
        <div className="mb-4 flex flex-col sm:flex-row gap-2">
          <input
            className={`${inputClass} flex-1`}
            placeholder="Поиск по названию или slug..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className={`${btnSecondary} shrink-0`} onClick={() => void load()} disabled={loading}>
            Обновить
          </button>
        </div>

        {loading ? (
          <p className="text-text-secondary text-sm">Загрузка...</p>
        ) : filtered.length === 0 ? (
          <p className="text-text-secondary text-sm">Статей не найдено.</p>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-xs text-text-secondary/60 uppercase tracking-wider border-b border-white/10">
                  <th className="py-2 px-3 font-medium">Название</th>
                  <th className="py-2 px-3 font-medium">Категория</th>
                  <th className="py-2 px-3 font-medium">Дата</th>
                  <th className="py-2 px-3 font-medium">Статус</th>
                  <th className="py-2 px-3 font-medium text-right">Действия</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((article) => (
                  <tr key={article.id} className="border-b border-white/5 last:border-0">
                    <td className="py-3 px-3">
                      <Link href={`/admin/articles/${article.id}`} className="font-medium hover:text-accent transition-colors">
                        {article.title}
                      </Link>
                      <div className="text-[11px] text-text-secondary/50">/advice/{article.slug}</div>
                    </td>
                    <td className="py-3 px-3 text-text-secondary">{CATEGORY_LABELS[article.category] || article.category}</td>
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
