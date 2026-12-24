'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { deleteCollectionItem, listCollection } from '@/lib/admin/client';
import { PageHeader, Panel, Notice, btnPrimary, btnDanger, btnSecondary, inputClass } from '@/components/admin/ui';
import type { ProjectRecord } from '@/lib/content/schemas';

const SERVICE_LABELS: Record<string, string> = {
  polish: 'Полировка',
  ceramic: 'Керамика',
  ppf_partial: 'PPF (частично)',
  ppf_full: 'PPF (полностью)',
  scratch_repair: 'Реставрация',
  pdr: 'PDR (удаление вмятин)',
};

export default function AdminGalleryPage() {
  const [items, setItems] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listCollection<ProjectRecord>('projects');
      setItems([...data].sort((a, b) => (b.date || '').localeCompare(a.date || '')));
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
        const data = await listCollection<ProjectRecord>('projects');
        if (!active) return;
        setItems([...data].sort((a, b) => (b.date || '').localeCompare(a.date || '')));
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
      (p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
    );
  }, [items, query]);

  const handleDelete = async (item: ProjectRecord) => {
    if (!window.confirm(`Удалить кейс «${item.title}»?`)) return;
    setDeletingId(item.id);
    setError('');
    try {
      await deleteCollectionItem('projects', item.id);
      setItems((prev) => prev.filter((p) => p.id !== item.id));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Галерея и кейсы"
        subtitle="Проекты, фото до/после и видео работ"
        actions={
          <Link href="/admin/gallery/new" className={btnPrimary}>
            + Новый кейс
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
          <p className="text-text-secondary text-sm">Кейсов не найдено.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filtered.map((project) => (
              <div
                key={project.id}
                className="bg-bg-secondary rounded-xl border border-white/10 overflow-hidden flex flex-col min-w-0"
              >
                <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-bg-primary">
                  {project.cover?.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.cover.src}
                      alt={project.cover.alt || project.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[11px] text-text-secondary/50">
                      Нет обложки
                    </div>
                  )}
                  <span
                    className={`absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full ${project.status === 'published'
                      ? 'bg-accent text-bg-primary font-medium'
                      : 'bg-bg-primary/80 text-text-secondary border border-white/10 backdrop-blur-sm'
                      }`}
                  >
                    {project.status === 'published' ? 'опубликован' : 'черновик'}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col min-w-0">
                  <Link
                    href={`/admin/gallery/${project.id}`}
                    title={project.title}
                    className="font-medium text-sm leading-5 hover:text-accent transition-colors line-clamp-2 min-h-10"
                  >
                    {project.title}
                  </Link>
                  <div className="text-[11px] text-text-secondary/50 mt-1.5">
                    {project.date} · фото: {project.photos?.length || 0} · до/после: {project.beforeAfter?.length || 0} · видео: {project.video ? 'есть' : 'нет'}
                  </div>
                  <div className="flex flex-wrap content-start gap-1 mt-2 mb-3 min-h-11">
                    {project.services?.map((s) => (
                      <span key={s} className="h-fit text-[10px] leading-4 bg-accent/10 text-accent px-1.5 py-0.5 rounded">
                        {SERVICE_LABELS[s] || s}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex gap-2 pt-3 border-t border-white/5">
                    <Link href={`/admin/gallery/${project.id}`} className={`${btnSecondary} flex-1`}>
                      Изменить
                    </Link>
                    <button
                      type="button"
                      className={`${btnDanger} shrink-0`}
                      disabled={deletingId === project.id}
                      onClick={() => void handleDelete(project)}
                    >
                      {deletingId === project.id ? '...' : 'Удалить'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
