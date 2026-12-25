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
import Icon from '@/components/ui/Icon';
import {
  deleteCollectionItem,
  getAdminArticleStats,
  listCollection,
  saveCollectionItem,
} from '@/lib/admin/client';
import { parseVkVideoUrl } from '@/lib/content/vk';
import type { ArticleRecord } from '@/lib/content/schemas';
import type { ArticleStatsSummary } from '@/lib/content/article-stats';

const numberFormat = new Intl.NumberFormat('ru-RU');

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
    summary: [],
    faq: [],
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

function StatBox({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-bg-secondary p-2.5">
      <div className="text-[10px] uppercase tracking-wider text-text-secondary/50">{label}</div>
      <div className="mt-0.5 text-lg font-semibold text-text-primary">{value}</div>
      {sub && <div className="text-[10px] text-text-secondary/50">{sub}</div>}
    </div>
  );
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
  const [articleStats, setArticleStats] = useState<ArticleStatsSummary | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (isNew) {
          if (active) setArticle(emptyArticle());
          return;
        }
        const [items, statsResponse] = await Promise.all([
          listCollection<ArticleRecord>('articles'),
          getAdminArticleStats().catch(() => null),
        ]);
        const found = items.find((item) => item.id === id);
        if (!active) return;
        if (!found) {
          setError('Статья не найдена');
        } else {
          setArticle({
            ...emptyArticle(),
            ...found,
            cover: found.cover && found.cover.src ? found.cover : { src: '', alt: '' },
            summary: found.summary ?? [],
            faq: found.faq ?? [],
            tags: found.tags ?? [],
          });
          setArticleStats(statsResponse?.items?.[found.slug] ?? null);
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

  const updateFaq = (index: number, key: 'question' | 'answer', value: string) => {
    setArticle((prev) => {
      if (!prev) return prev;
      const faq = [...(prev.faq ?? [])];
      const current = faq[index] ?? { question: '', answer: '' };
      faq[index] = { ...current, [key]: value };
      return { ...prev, faq };
    });
  };

  const addFaqItem = () => {
    setArticle((prev) => (prev ? { ...prev, faq: [...(prev.faq ?? []), { question: '', answer: '' }] } : prev));
  };

  const removeFaqItem = (index: number) => {
    setArticle((prev) => {
      if (!prev) return prev;
      return { ...prev, faq: (prev.faq ?? []).filter((_, i) => i !== index) };
    });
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

    const faq = (article.faq ?? [])
      .map((item) => ({ question: item.question.trim(), answer: item.answer.trim() }))
      .filter((item) => item.question || item.answer);
    if (faq.some((item) => !item.question || !item.answer)) {
      return setError('В блоке FAQ заполните и вопрос, и ответ — или удалите пустой пункт');
    }

    setSaving(true);
    try {
      const payload: ArticleRecord = {
        ...article,
        video,
        summary: (article.summary ?? []).map((item) => item.trim()).filter(Boolean).slice(0, 8),
        faq,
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

  const summaryItems = article.summary ?? [];
  const faqItems = article.faq ?? [];
  const effectiveSeoTitle = (article.seoTitle || article.title).trim();
  const effectiveSeoDescription = (article.seoDescription || article.description).trim();
  const seoChecks = [
    {
      ok: effectiveSeoTitle.length >= 30 && effectiveSeoTitle.length <= 70,
      text: `SEO Title: ${effectiveSeoTitle.length} зн. (рекомендуется 30–70)`,
    },
    {
      ok: effectiveSeoDescription.length >= 70 && effectiveSeoDescription.length <= 180,
      text: `SEO Description: ${effectiveSeoDescription.length} зн. (рекомендуется 70–180)`,
    },
    { ok: Boolean(article.cover.alt.trim()), text: 'Заполнен alt-текст обложки' },
    { ok: article.tags.filter((t) => t.trim()).length >= 2, text: 'Добавлено минимум 2 тега' },
    { ok: summaryItems.filter((s) => s.trim()).length >= 3, text: '«Коротко о главном»: 3–5 тезисов' },
    {
      ok: faqItems.filter((i) => i.question.trim() && i.answer.trim()).length >= 2,
      text: 'FAQ: минимум 2 вопроса с ответами',
    },
  ];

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
              <Field
                label="Коротко о главном (по одному тезису в строке)"
                hint="Показывается в начале статьи. Оптимально 3–5 коротких тезисов."
              >
                <textarea
                  className={inputClass}
                  rows={4}
                  value={summaryItems.join('\n')}
                  onChange={(e) => update('summary', e.target.value.split('\n'))}
                  placeholder={'Когда можно мыть авто после керамики\nЧем опасны щётки на автомойке\nКак продлить срок службы покрытия'}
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

            <Panel className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">Частые вопросы (FAQ)</span>
                <button type="button" className={btnSecondary} onClick={addFaqItem}>
                  + Добавить вопрос
                </button>
              </div>
              <p className="text-[11px] text-text-secondary/50">
                Блок выводится в конце статьи и добавляется в разметку FAQPage для поисковиков.
              </p>
              {faqItems.length === 0 ? (
                <p className="text-xs text-text-secondary/60">Вопросов пока нет.</p>
              ) : (
                <div className="space-y-3">
                  {faqItems.map((item, index) => (
                    <div key={index} className="space-y-2 rounded-lg border border-white/10 bg-bg-secondary p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-text-secondary/60">Вопрос {index + 1}</span>
                        <button
                          type="button"
                          className="text-[11px] text-red-400 hover:text-red-300 transition-colors"
                          onClick={() => removeFaqItem(index)}
                        >
                          Удалить
                        </button>
                      </div>
                      <input
                        className={inputClass}
                        value={item.question}
                        onChange={(e) => updateFaq(index, 'question', e.target.value)}
                        placeholder="Вопрос"
                      />
                      <textarea
                        className={inputClass}
                        rows={3}
                        value={item.answer}
                        onChange={(e) => updateFaq(index, 'answer', e.target.value)}
                        placeholder="Короткий понятный ответ"
                      />
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <div className="min-w-0 space-y-4">
            {!isNew && (
              <Panel className="space-y-3">
                <div className="text-sm font-medium">Статистика статьи</div>
                {articleStats && (articleStats.viewsTotal > 0 || articleStats.votes > 0) ? (
                  <div className="grid grid-cols-2 gap-2">
                    <StatBox label="Просмотры 30 дн" value={numberFormat.format(articleStats.views30)} />
                    <StatBox label="Всего" value={numberFormat.format(articleStats.viewsTotal)} />
                    <StatBox
                      label="Дочитываемость"
                      value={articleStats.finishRatePercent !== null ? `${articleStats.finishRatePercent}%` : '—'}
                    />
                    <StatBox
                      label="Полезность"
                      value={articleStats.helpfulPercent !== null ? `${articleStats.helpfulPercent}%` : '—'}
                      sub={articleStats.votes > 0 ? `${articleStats.up} да · ${articleStats.down} нет` : undefined}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-text-secondary/60">
                    Просмотров пока нет. Статистика появится после публикации и первых просмотров.
                  </p>
                )}
                <p className="text-[11px] text-text-secondary/50">
                  Просмотр засчитывается после 10 секунд на странице или 40% прокрутки.
                </p>
              </Panel>
            )}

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
                  <option value="hydrophobic">Антидождь</option>
                </select>
              </Field>

              <p className="text-[11px] text-text-secondary/50 -mt-2">
                0 — сортировка по популярности на сайте; 1, 2… — закрепить выше остальных.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Дата публикации">
                  <input
                    type="date"
                    className={inputClass}
                    value={article.date}
                    onChange={(e) => update('date', e.target.value)}
                  />
                </Field>
                <Field label="Закрепление">
                  <input
                    type="number"
                    min={0}
                    className={inputClass}
                    value={article.order}
                    onChange={(e) => update('order', Math.max(0, Number(e.target.value) || 0))}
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
                <Field label="Время чтения, мин" hint={`≈ ${Math.max(1, Math.ceil(words / 180))} мин по тексту`}>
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

            <Panel>
              <div className="mb-3 text-sm font-medium">Проверка для SEO</div>
              <ul className="space-y-2">
                {seoChecks.map((check) => (
                  <li key={check.text} className="flex items-start gap-2 text-xs leading-snug">
                    <Icon
                      name={check.ok ? 'FaCheckCircle' : 'FaExclamationCircle'}
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${check.ok ? 'text-accent' : 'text-text-secondary/50'}`}
                    />
                    <span className={check.ok ? 'text-text-secondary' : 'text-text-secondary/70'}>{check.text}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
