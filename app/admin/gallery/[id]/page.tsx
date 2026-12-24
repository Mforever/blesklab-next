'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Field,
  ImageRefField,
  ImageUrlField,
  PhotoCardField,
  Notice,
  PageHeader,
  Panel,
  SlugInput,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from '@/components/admin/ui';
import { deleteCollectionItem, listCollection, saveCollectionItem } from '@/lib/admin/client';
import { parseVkVideoUrl } from '@/lib/content/vk';
import type { ProjectRecord } from '@/lib/content/schemas';

const SERVICE_OPTIONS: { id: ProjectRecord['services'][number]; label: string }[] = [
  { id: 'polish', label: 'Полировка' },
  { id: 'ceramic', label: 'Керамика' },
  { id: 'ppf_partial', label: 'Бронирование PPF (частично)' },
  { id: 'ppf_full', label: 'Бронирование PPF (полностью)' },
  { id: 'scratch_repair', label: 'Реставрация сколов и царапин' },
  { id: 'pdr', label: 'Беспокрасочное удаление вмятин (PDR)' },
];

function emptyProject(): ProjectRecord {
  const now = new Date().toISOString();
  return {
    id: '',
    slug: '',
    title: '',
    description: '',
    cover: { src: '', alt: '' },
    photos: [{ src: '', alt: '', caption: '' }],
    video: '',
    beforeAfter: [],
    services: [],
    date: now.slice(0, 10),
    status: 'draft',
    order: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export default function AdminProjectEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id || 'new';
  const isNew = id === 'new';

  const [project, setProject] = useState<ProjectRecord | null>(null);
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
          if (active) setProject(emptyProject());
          return;
        }
        const items = await listCollection<ProjectRecord>('projects');
        const found = items.find((item) => item.id === id);
        if (!active) return;
        if (!found) {
          setError('Кейс не найден');
        } else {
          setProject({
            ...emptyProject(),
            ...found,
            cover: found.cover?.src ? found.cover : { src: '', alt: '' },
            photos: found.photos?.length ? found.photos : [{ src: '', alt: '', caption: '' }],
            beforeAfter: found.beforeAfter || [],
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

  const update = <K extends keyof ProjectRecord>(key: K, value: ProjectRecord[K]) => {
    setProject((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const toggleService = (service: ProjectRecord['services'][number]) => {
    setProject((prev) => {
      if (!prev) return prev;
      const has = prev.services.includes(service);
      return {
        ...prev,
        services: has ? prev.services.filter((s) => s !== service) : [...prev.services, service],
      };
    });
  };

  const updatePhoto = (index: number, patch: Partial<ProjectRecord['photos'][number]>) => {
    setProject((prev) => {
      if (!prev) return prev;
      const photos = prev.photos.map((photo, i) => (i === index ? { ...photo, ...patch } : photo));
      return { ...prev, photos };
    });
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    setProject((prev) => {
      if (!prev) return prev;
      const target = index + direction;
      if (target < 0 || target >= prev.photos.length) return prev;
      const photos = [...prev.photos];
      [photos[index], photos[target]] = [photos[target], photos[index]];
      return { ...prev, photos };
    });
  };

  const addPhoto = () => {
    setProject((prev) =>
      prev ? { ...prev, photos: [...prev.photos, { src: '', alt: '', caption: '' }] } : prev
    );
  };

  const removePhoto = (index: number) => {
    setProject((prev) => {
      if (!prev) return prev;
      return { ...prev, photos: prev.photos.filter((_, i) => i !== index) };
    });
  };

  const addBeforeAfter = () => {
    setProject((prev) =>
      prev ? { ...prev, beforeAfter: [...(prev.beforeAfter || []), { title: '', before: '', after: '' }] } : prev
    );
  };

  const updateBeforeAfter = (
    index: number,
    patch: Partial<{ title: string; before: string; after: string }>
  ) => {
    setProject((prev) => {
      if (!prev) return prev;
      const list = (prev.beforeAfter || []).map((item, i) => (i === index ? { ...item, ...patch } : item));
      return { ...prev, beforeAfter: list };
    });
  };

  const removeBeforeAfter = (index: number) => {
    setProject((prev) =>
      prev ? { ...prev, beforeAfter: (prev.beforeAfter || []).filter((_, i) => i !== index) } : prev
    );
  };

  const handleSave = async () => {
    if (!project || saving) return;
    setError('');
    setNotice('');

    if (!project.title.trim()) return setError('Укажите название кейса');
    if (!project.slug.trim()) return setError('Укажите slug');
    if (!project.description.trim()) return setError('Добавьте описание');
    if (!project.cover.src.trim()) return setError('Добавьте обложку');
    if (project.services.length === 0) return setError('Выберите хотя бы одну услугу');

    const photos = project.photos.filter((p) => p.src.trim());
    if (photos.length === 0) return setError('Добавьте хотя бы одно фото в галерею');

    let video = (project.video || '').trim();
    if (video) {
      const parsed = parseVkVideoUrl(video);
      if (!parsed) return setError('Некорректная ссылка на VK Видео');
      video = parsed.embedUrl;
    }

    const beforeAfter = (project.beforeAfter || [])
      .filter((item) => item.before.trim() && item.after.trim())
      .map((item) => ({ title: item.title.trim(), before: item.before.trim(), after: item.after.trim() }));

    setSaving(true);
    try {
      const payload: ProjectRecord = {
        ...project,
        video,
        photos,
        beforeAfter,
      };
      const result = await saveCollectionItem<ProjectRecord>('projects', payload);
      setProject(result.item);
      setNotice(`Сохранено. ${result.deploy.message}`);
      if (isNew) {
        router.replace(`/admin/gallery/${result.item.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!project || isNew) return;
    if (!window.confirm(`Удалить кейс «${project.title}»?`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteCollectionItem('projects', project.id);
      router.replace('/admin/gallery');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setDeleting(false);
    }
  };

  if (loading) {
    return <p className="text-text-secondary text-sm">Загрузка...</p>;
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <Notice type="error">{error || 'Кейс не найден'}</Notice>
        <Link href="/admin/gallery" className={btnSecondary}>
          ← К списку кейсов
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={isNew ? 'Новый кейс' : 'Редактирование кейса'}
        subtitle={isNew ? 'Добавьте работу в галерею' : `/gallery/${project.slug}`}
        actions={
          <>
            <Link href="/admin/gallery" className={btnSecondary}>
              ← К списку
            </Link>
            {!isNew && (
              <>
                <a
                  href={`/gallery/${project.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnSecondary}
                >
                  Открыть на сайте ↗
                </a>
                <button type="button" className={btnDanger} onClick={() => void handleDelete()} disabled={deleting}>
                  {deleting ? 'Удаление...' : 'Удалить'}
                </button>
              </>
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
              <Field label="Название кейса *">
                <input
                  className={inputClass}
                  value={project.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="BMW X5 — полировка + керамика"
                />
              </Field>
              <SlugInput value={project.slug} onChange={(v) => update('slug', v)} source={project.title} />
              <Field label="Описание *">
                <textarea
                  className={inputClass}
                  rows={4}
                  value={project.description}
                  onChange={(e) => update('description', e.target.value)}
                />
              </Field>
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Фотографии кейса *</h2>
                <button type="button" className={btnSecondary} onClick={addPhoto}>
                  + Добавить фото
                </button>
              </div>
              <p className="text-[11px] text-text-secondary/60">
                Горизонтальные фото 4:3, 1600–3000 px по длинной стороне, без надписей и коллажей. Для полного кейса — 6–8 фото: до, процесс, результат, детали.
              </p>
              {project.photos.map((photo, index) => (
                <div key={index} className="bg-bg-secondary rounded-xl p-3 sm:p-4 border border-white/10 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-text-secondary">Фото {index + 1}</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        className="px-2 py-1 text-xs rounded bg-bg-element border border-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                        disabled={index === 0}
                        onClick={() => movePhoto(index, -1)}
                        title="Выше"
                        aria-label="Переместить фото выше"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="px-2 py-1 text-xs rounded bg-bg-element border border-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                        disabled={index === project.photos.length - 1}
                        onClick={() => movePhoto(index, 1)}
                        title="Ниже"
                        aria-label="Переместить фото ниже"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="px-2 py-1 text-xs rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                        disabled={project.photos.length <= 1}
                        onClick={() => removePhoto(index)}
                      >
                        Убрать
                      </button>
                    </div>
                  </div>
                  <PhotoCardField
                    value={photo}
                    onChange={(next) => updatePhoto(index, next)}
                    folder="gallery"
                  />
                </div>
              ))}
            </Panel>

            <Panel className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Блок «До / После» (необязательно)</h2>
                <button type="button" className={btnSecondary} onClick={addBeforeAfter}>
                  + Добавить пару
                </button>
              </div>
              <p className="text-[11px] text-text-secondary/60">
                Формат 16:10, одинаковые ракурс, свет и кроп. Для кейса достаточно 2–3 пар; подписи «До/После» сайт добавит сам.
              </p>
              {(project.beforeAfter || []).length === 0 && (
                <p className="text-text-secondary text-xs">
                  Добавьте пары «до/после», чтобы показать результат на странице кейса.
                </p>
              )}
              {(project.beforeAfter || []).map((item, index) => (
                <div key={index} className="bg-bg-secondary rounded-xl p-3 sm:p-4 border border-white/10 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-text-secondary">Пара {index + 1}</span>
                    <button
                      type="button"
                      className="px-2 py-1 text-xs rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                      onClick={() => removeBeforeAfter(index)}
                    >
                      Убрать
                    </button>
                  </div>
                  <Field label="Заголовок пары">
                    <input
                      className={inputClass}
                      value={item.title}
                      onChange={(e) => updateBeforeAfter(index, { title: e.target.value })}
                      placeholder="До и после полировки"
                    />
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <ImageUrlField
                      label="До"
                      value={item.before}
                      onChange={(v) => updateBeforeAfter(index, { before: v })}
                      folder="before-after"
                    />
                    <ImageUrlField
                      label="После"
                      value={item.after}
                      onChange={(v) => updateBeforeAfter(index, { after: v })}
                      folder="before-after"
                    />
                  </div>
                </div>
              ))}
            </Panel>
          </div>

          <div className="space-y-4 min-w-0">
            <Panel className="space-y-4">
              <Field label="Статус">
                <select
                  className={inputClass}
                  value={project.status}
                  onChange={(e) => update('status', e.target.value as ProjectRecord['status'])}
                >
                  <option value="draft">Черновик</option>
                  <option value="published">Опубликован</option>
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Дата">
                  <input
                    type="date"
                    className={inputClass}
                    value={project.date}
                    onChange={(e) => update('date', e.target.value)}
                  />
                </Field>
                <Field label="Порядок">
                  <input
                    type="number"
                    className={inputClass}
                    value={project.order}
                    onChange={(e) => update('order', Number(e.target.value) || 0)}
                  />
                </Field>
              </div>
              <div>
                <label className={labelClass}>Услуги *</label>
                <div className="space-y-2">
                  {SERVICE_OPTIONS.map((service) => (
                    <label key={service.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={project.services.includes(service.id)}
                        onChange={() => toggleService(service.id)}
                        className="w-4 h-4 rounded bg-bg-secondary border-white/20 accent-[var(--color-accent)]"
                      />
                      <span>{service.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </Panel>

            <Panel>
              <ImageRefField
                label="Обложка кейса *"
                value={project.cover}
                onChange={(v) => update('cover', v)}
                folder="gallery"
                hint="Горизонтальная 4:3 или 3:2, 1600–3000 px. Авто держите в центре с запасом по краям: обложка обрезается в 16:10, 4:5 и 16:9."
              />
            </Panel>

            <Panel className="space-y-2">
              <Field label="Видео VK (необязательно)">
                <input
                  className={inputClass}
                  value={project.video || ''}
                  onChange={(e) => update('video', e.target.value)}
                  placeholder="https://vkvideo.ru/video-..."
                />
                <p className="text-[11px] text-text-secondary/50 mt-1">
                  Горизонтальный ролик 16:9, 1080p, 20–40 сек. Ссылка на VK Видео при сохранении преобразуется в embed-ссылку.
                </p>
              </Field>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
