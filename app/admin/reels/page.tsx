'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { deleteCollectionItem, listCollection } from '@/lib/admin/client';
import { PageHeader, Panel, Notice, btnPrimary, btnDanger, btnSecondary } from '@/components/admin/ui';
import type { ReelRecord } from '@/lib/content/schemas';

export default function AdminReelsPage() {
  const [items, setItems] = useState<ReelRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await listCollection<ReelRecord>('reels');
        if (!active) return;
        setItems(data);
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

  const videoUsage = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = item.videoUrl.trim().toLowerCase();
      if (!key) continue;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [items]);

  const handleDelete = async (item: ReelRecord) => {
    if (!window.confirm(`Удалить видео «${item.title}»?`)) return;
    setDeletingId(item.id);
    setError('');
    try {
      await deleteCollectionItem('reels', item.id);
      setItems((prev) => prev.filter((r) => r.id !== item.id));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Короткие видео"
        subtitle="Ролики раздела «Короткие видео» на главной"
        actions={
          <Link href="/admin/reels/new" className={btnPrimary}>
            + Новое видео
          </Link>
        }
      />

      {error && (
        <div className="mb-4">
          <Notice type="error">{error}</Notice>
        </div>
      )}

      <Notice type="info">
        <span className="block space-y-1">
          <span className="block">Вертикальные ролики 9:16, 1080×1920, 20–40 сек. Одна карточка — одна уникальная ссылка VK Видео.</span>
          <span className="block">Длительность должна совпадать с роликом: карточка переключается через длительность + 0,5 сек. Обложка — кадр 9:16 из этого же ролика без текста.</span>
        </span>
      </Notice>

      <Panel className="mt-4">
        {loading ? (
          <p className="text-text-secondary text-sm">Загрузка...</p>
        ) : items.length === 0 ? (
          <p className="text-text-secondary text-sm">Видео пока нет.</p>
        ) : (
          <div className="space-y-2">
            {items.map((reel) => {
              const usage = videoUsage.get(reel.videoUrl.trim().toLowerCase()) || 0;
              return (
              <div
                key={reel.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 bg-bg-secondary rounded-xl p-3 border border-white/10"
              >
                <div className="w-full sm:w-32 aspect-video rounded-lg overflow-hidden bg-bg-primary shrink-0">
                  {reel.thumbnail?.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={reel.thumbnail.src}
                      alt={reel.thumbnail.alt || reel.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] text-text-secondary/40">
                      без обложки
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${reel.status === 'published'
                        ? 'bg-green-500/15 text-green-400'
                        : 'bg-white/10 text-text-secondary'
                        }`}
                    >
                      {reel.status === 'published' ? 'опубликовано' : 'черновик'}
                    </span>
                    <span className="text-[11px] text-text-secondary/50">
                      {reel.duration} сек · порядок {reel.order}
                    </span>
                    {!reel.thumbnail?.src && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">
                        нет обложки
                      </span>
                    )}
                    {usage > 1 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-300 border border-yellow-500/20">
                        дубль видео ×{usage}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/admin/reels/${reel.id}`}
                    className="font-medium text-sm hover:text-accent transition-colors block truncate"
                  >
                    {reel.title}
                  </Link>
                  <div className="text-[11px] text-text-secondary/50 truncate mt-0.5">
                    {reel.description || 'Без описания'}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={`/admin/reels/${reel.id}`} className={btnSecondary}>
                    Изменить
                  </Link>
                  <button
                    type="button"
                    className={btnDanger}
                    disabled={deletingId === reel.id}
                    onClick={() => void handleDelete(reel)}
                  >
                    {deletingId === reel.id ? '...' : 'Удалить'}
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
