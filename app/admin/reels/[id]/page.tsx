'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Field,
  ImageRefField,
  Notice,
  PageHeader,
  Panel,
  SlugInput,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
} from '@/components/admin/ui';
import { deleteCollectionItem, listCollection, saveCollectionItem } from '@/lib/admin/client';
import { parseVkVideoUrl } from '@/lib/content/vk';
import type { ReelRecord } from '@/lib/content/schemas';

function emptyReel(): ReelRecord {
  const now = new Date().toISOString();
  return {
    id: '',
    slug: '',
    title: '',
    description: '',
    videoUrl: '',
    thumbnail: undefined,
    duration: 30,
    views: 0,
    likes: 0,
    service: '',
    date: now.slice(0, 10),
    status: 'draft',
    order: 0,
  };
}

export default function AdminReelEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id || 'new';
  const isNew = id === 'new';

  const [reel, setReel] = useState<ReelRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (isNew) {
          if (active) setReel(emptyReel());
          return;
        }
        const items = await listCollection<ReelRecord>('reels');
        const found = items.find((item) => item.id === id);
        if (!active) return;
        if (!found) {
          setError('Видео не найдено');
        } else {
          setReel({
            ...emptyReel(),
            ...found,
            thumbnail: found.thumbnail?.src ? found.thumbnail : undefined,
          });
        }
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isNew]);

  const update = <K extends keyof ReelRecord>(key: K, value: ReelRecord[K]) => {
    setReel((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async () => {
    if (!reel || saving) return;
    setError('');
    setNotice('');

    if (!reel.title.trim()) return setError('Укажите название видео');
    if (!reel.slug.trim()) return setError('Укажите slug');
    if (!reel.videoUrl.trim()) return setError('Укажите ссылку на VK Видео');

    const parsed = parseVkVideoUrl(reel.videoUrl);
    if (!parsed) {
      return setError(
        'Некорректная ссылка на VK Видео. Подойдут ссылки вида https://vkvideo.ru/video-123456_789012 или https://vkvideo.ru/video_ext.php?oid=-123&id=456&hash=...'
      );
    }

    setSaving(true);
    try {
      const thumbnail =
        reel.thumbnail && reel.thumbnail.src.trim()
          ? { src: reel.thumbnail.src.trim(), alt: reel.thumbnail.alt || reel.title }
          : undefined;
      const payload: ReelRecord = {
        ...reel,
        videoUrl: parsed.embedUrl,
        thumbnail,
      };
      const result = await saveCollectionItem<ReelRecord>('reels', payload);
      setReel({ ...result.item, thumbnail: result.item.thumbnail?.src ? result.item.thumbnail : undefined });
      setNotice(`Сохранено. ${result.deploy.message}`);
      if (isNew) {
        router.replace(`/admin/reels/${result.item.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!reel || isNew) return;
    if (!window.confirm(`Удалить видео «${reel.title}»?`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteCollectionItem('reels', reel.id);
      router.replace('/admin/reels');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setDeleting(false);
    }
  };

  if (loading) {
    return <p className="text-text-secondary text-sm">Загрузка...</p>;
  }

  if (!reel) {
    return (
      <div className="space-y-4">
        <Notice type="error">{error || 'Видео не найдено'}</Notice>
        <Link href="/admin/reels" className={btnSecondary}>
          ← К списку видео
        </Link>
      </div>
    );
  }

  const previewEmbed = reel.videoUrl ? parseVkVideoUrl(reel.videoUrl) : null;

  return (
    <div>
      <PageHeader
        title={isNew ? 'Новое видео' : 'Редактирование видео'}
        subtitle="Короткие ролики VK Видео"
        actions={
          <>
            <Link href="/admin/reels" className={btnSecondary}>
              ← К списку
            </Link>
            {!isNew && (
              <button type="button" className={btnDanger} onClick={() => void handleDelete()} disabled={deleting}>
                {deleting ? 'Удаление...' : 'Удалить'}
              </button>
            )}
            <button type="button" className={btnPrimary} onClick={() => void handleSave()} disabled={saving}>
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </>
        }
      />

      <div className="space-y-4">
        {error && <Notice type="error">{error}</Notice>}
        {notice && <Notice type="success">{notice}</Notice>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4 min-w-0">
            <Panel className="space-y-4">
              <Field label="Название видео *">
                <input
                  className={inputClass}
                  value={reel.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="Убираем глубокие царапины: до и после"
                />
              </Field>
              <SlugInput value={reel.slug} onChange={(v) => update('slug', v)} source={reel.title} />
              <Field label="Описание">
                <textarea
                  className={inputClass}
                  rows={4}
                  value={reel.description}
                  onChange={(e) => update('description', e.target.value)}
                />
              </Field>
              <Field
                label="Ссылка на VK Видео *"
                hint="Вертикальный ролик 9:16, 1080×1920, 20–40 сек. Одна карточка — одна уникальная ссылка. Можно вставить обычную ссылку на ролик или готовую embed-ссылку video_ext.php."
              >
                <input
                  className={inputClass}
                  value={reel.videoUrl}
                  onChange={(e) => update('videoUrl', e.target.value)}
                  placeholder="https://vkvideo.ru/video-123456_789012"
                />
              </Field>
              {previewEmbed && (
                <div className="rounded-xl overflow-hidden border border-white/10 bg-black aspect-video">
                  <iframe
                    src={previewEmbed.embedUrl}
                    title={reel.title || 'Предпросмотр видео'}
                    className="w-full h-full"
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;"
                  />
                </div>
              )}
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Статус">
                <select
                  className={inputClass}
                  value={reel.status}
                  onChange={(e) => update('status', e.target.value as ReelRecord['status'])}
                >
                  <option value="draft">Черновик</option>
                  <option value="published">Опубликовано</option>
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Длительность, сек" hint="Точно как в ролике">
                  <input
                    type="number"
                    min={1}
                    max={600}
                    className={inputClass}
                    value={reel.duration}
                    onChange={(e) => update('duration', Number(e.target.value) || 1)}
                  />
                </Field>
                <Field label="Порядок">
                  <input
                    type="number"
                    className={inputClass}
                    value={reel.order}
                    onChange={(e) => update('order', Number(e.target.value) || 0)}
                  />
                </Field>
              </div>
              <Field label="Услуга (подпись)">
                <input
                  className={inputClass}
                  value={reel.service}
                  onChange={(e) => update('service', e.target.value)}
                  placeholder="Полировка"
                />
              </Field>
              <Field label="Дата">
                <input
                  type="date"
                  className={inputClass}
                  value={reel.date || ''}
                  onChange={(e) => update('date', e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Просмотры">
                  <input
                    type="number"
                    min={0}
                    className={inputClass}
                    value={reel.views}
                    onChange={(e) => update('views', Number(e.target.value) || 0)}
                  />
                </Field>
                <Field label="Лайки">
                  <input
                    type="number"
                    min={0}
                    className={inputClass}
                    value={reel.likes}
                    onChange={(e) => update('likes', Number(e.target.value) || 0)}
                  />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <div>
                <ImageRefField
                  label="Обложка (необязательно)"
                  value={reel.thumbnail || { src: '', alt: '' }}
                  onChange={(v) => update('thumbnail', v.src.trim() ? v : undefined)}
                  folder="reels"
                />
              </div>
              <p className="text-[11px] text-text-secondary/50">
                Обложка 9:16 (1080×1920) — кадр из этого же ролика без текста. Если обложка не задана, в неактивной карточке будет пустая градиентная заглушка.
              </p>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
