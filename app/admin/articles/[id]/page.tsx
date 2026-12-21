'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import TipTapEditor from '@/components/admin/TipTapEditor';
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
import type { ArticleRecord } from '@/lib/content/schemas';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyArticle(): ArticleRecord {
  const now = new Date().toISOString();
  return {
    id: '',
    slug: '',
    title: '',
    description: '',
    seoTitle: '',
    seoDescription: '',
    date: today(),
    category: 'general',
    author: 'Дмитрий Руденко',
    cover: { src: '', alt: '' },
    video: '',
    body: '<p></p>',
    tags: [],
    readTime: 5,
    status: 'draft',
    order: 0,
    createdAt: now,
    updatedAt: now,
  };
}

function countWords(html: string): number {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
}

export default function AdminArticleEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id || 'new';
  const isNew = id === 'new';

  const [article, setArticle] = useState<ArticleRecord | null>(null);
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
          if (active) setArticle(emptyArticle());
          return;
        }
        const items = await listCollection<ArticleRecord>('articles');
        const found = items.find((item) => item.id === id);
        if (!active) return;
        if (!found) {
          setError('Статья не найдена');
        } else {
          setArticle({
            ...emptyArticle(),
            ...found,
            cover: found.cover && found.cover.src ? found.cover : { src: '', alt: '' },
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

  const words = useMemo(() => (article ? countWords(article.body || '') : 0), [article]);

  const update = <K extends keyof ArticleRecord>(key: K, value: ArticleRecord[K]) => {
    setArticle((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async () => {
    if (!article || saving) return;
    setError('');
    setNotice('');

    if (!article.title.trim()) return setError('Укажите название статьи');
    if (!article.description.trim()) return setError('Укажите краткое описание');
    if (!article.slug.trim()) return setError('Укажите slug');
    if (!article.cover.src.trim()) return setError('Добавьте обложку статьи');

    let video = (article.video || '').trim();
    if (video) {
      const parsed = parseVkVideoUrl(video);
      if (!parsed) return setError('Некорректная ссылка на VK Видео');
      video = parsed.embedUrl;
    }

    setSaving(true);
    try {
      const payload: ArticleRecord = {
        ...article,
        video,
        readTime: Math.max(1, Math.min(180, article.readTime || Math.ceil(words / 180) || 1)),
        tags: article.tags.map((t) => t.trim()).filter(Boolean),
        body: article.body && article.body.trim() ? article.body : '<p></p>',
      };
      const result = await saveCollectionItem<ArticleRecord>('articles', payload);
      setArticle(result.item);
      setNotice(`Сохранено. ${result.deploy.message}`);
      if (isNew) {
        router.replace(`/admin/articles/${result.item.id}`);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!article || isNew) return;
    if (!window.confirm(`Удалить статью «${article.title}»?`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteCollectionItem('articles', article.id);
      router.replace('/admin/articles');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setDeleting(false);
    }
  };

  if (loading) {
    return <p className="text-text-secondary text-sm">Загрузка...</p>;
  }

  if (!article) {
    return (
      <div className="space-y-4">
        <Notice type="error">{error || 'Статья не найдена'}</Notice>
        <Link href="/admin/articles" className={btnSecondary}>
          ← К списку статей
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={isNew ? 'Новая статья' : 'Редактирование статьи'}
        subtitle={isNew ? 'Заполните материал и опубликуйте его на сайте' : `/advice/${article.slug}`}
        actions={
          <>
            <Link href="/admin/articles" className={btnSecondary}>
              ← К списку
            </Link>
            {!isNew && (
              <>
                <a
                  href={`/advice/${article.slug}`}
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
              <Field label="Название статьи *">
                <input
                  className={inputClass}
                  value={article.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="Например: Как ухаживать за керамикой зимой"
                />
              </Field>
              <SlugInput value={article.slug} onChange={(v) => update('slug', v)} source={article.title} />
              <Field label="Краткое описание (для карточки и SEO) *">
                <textarea
                  className={inputClass}
                  rows={3}
                  value={article.description}
                  onChange={(e) => update('description', e.target.value)}
                />
              </Field>
            </Panel>

            <Panel>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Текст статьи</span>
                <span className="text-[11px] text-text-secondary/50">Слов: ~{words}</span>
              </div>
              <TipTapEditor
                key={article.id || 'new'}
                value={article.body}
                onChange={(html) => update('body', html)}
                folder="articles"
              />
            </Panel>
          </div>

          <div className="space-y-4">
            <Panel className="space-y-4">
              <Field label="Статус">
                <select
                  className={inputClass}
                  value={article.status}
                  onChange={(e) => update('status', e.target.value as ArticleRecord['status'])}
                >
                  <option value="draft">Черновик (не видна на сайте)</option>
                  <option value="published">Опубликована</option>
                </select>
              </Field>

              <Field label="Категория">
                <select
                  className={inputClass}
                  value={article.category}
                  onChange={(e) => update('category', e.target.value as ArticleRecord['category'])}
                >
                  <option value="general">Общее</option>
                  <option value="ceramic">Керамика</option>
                  <option value="polish">Полировка</option>
                  <option value="ppf">Бронирование плёнкой</option>
                  <option value="headlights">Фары</option>
                </select>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Дата публикации">
                  <input
                    type="date"
                    className={inputClass}
                    value={article.date}
                    onChange={(e) => update('date', e.target.value)}
                  />
                </Field>
                <Field label="Порядок">
                  <input
                    type="number"
                    className={inputClass}
                    value={article.order}
                    onChange={(e) => update('order', Number(e.target.value) || 0)}
                  />
                </Field>
              </div>

              <Field label="Автор">
                <input
                  className={inputClass}
                  value={article.author}
                  onChange={(e) => update('author', e.target.value)}
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Время чтения, мин">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    className={inputClass}
                    value={article.readTime}
                    onChange={(e) => update('readTime', Number(e.target.value) || 1)}
                  />
                </Field>
                <Field label="Теги (через запятую)">
                  <input
                    className={inputClass}
                    value={article.tags.join(', ')}
                    onChange={(e) => update('tags', e.target.value.split(',').map((t) => t.trimStart()))}
                    placeholder="керамика, уход"
                  />
                </Field>
              </div>
            </Panel>

            <Panel className="space-y-4">
              <ImageRefField
                label="Обложка статьи *"
                value={article.cover}
                onChange={(v) => update('cover', v)}
                folder="articles"
                hint="Загрузите файл (сжимается в WebP) или укажите путь/URL."
              />
              <Field label="Видео VK (необязательно)">
                <input
                  className={inputClass}
                  value={article.video || ''}
                  onChange={(e) => update('video', e.target.value)}
                  placeholder="https://vkvideo.ru/video-..."
                />
                <p className="text-[11px] text-text-secondary/50 mt-1">
                  Если указать, видео появится в статье. Можно вставить и внутрь текста через редактор.
                </p>
              </Field>
            </Panel>

            <Panel className="space-y-4">
              <div className="text-sm font-medium">SEO</div>
              <Field label="SEO Title" hint="Если пусто — используется название">
                <input
                  className={inputClass}
                  value={article.seoTitle || ''}
                  onChange={(e) => update('seoTitle', e.target.value)}
                />
              </Field>
              <Field label="SEO Description" hint="Если пусто — используется краткое описание">
                <textarea
                  className={inputClass}
                  rows={3}
                  value={article.seoDescription || ''}
                  onChange={(e) => update('seoDescription', e.target.value)}
                />
              </Field>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
