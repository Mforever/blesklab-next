'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Field,
  Notice,
  PageHeader,
  Panel,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
} from '@/components/admin/ui';
import { deleteCollectionItem, listCollection, saveCollectionItem } from '@/lib/admin/client';
import type { ReviewRecord } from '@/lib/content/schemas';

type Tab = 'pending' | 'approved' | 'rejected' | 'all';

const TABS: { id: Tab; label: string }[] = [
  { id: 'pending', label: 'На модерации' },
  { id: 'approved', label: 'Опубликованные' },
  { id: 'rejected', label: 'Отклонённые' },
  { id: 'all', label: 'Все' },
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'на модерации',
  approved: 'опубликован',
  rejected: 'отклонён',
};

function emptyReview(): ReviewRecord {
  const now = new Date();
  return {
    id: '',
    name: '',
    carModel: 'Не указана',
    service: '',
    rating: 5,
    text: '',
    date: now.toISOString().slice(0, 10),
    verified: false,
    status: 'approved',
    source: 'manual',
    createdAt: now.toISOString(),
  };
}

export default function AdminReviewsPage() {
  const [items, setItems] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState<Tab>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [editing, setEditing] = useState<ReviewRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listCollection<ReviewRecord>('reviews');
      setItems(data);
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
        const data = await listCollection<ReviewRecord>('reviews');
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

  const counts = useMemo(() => {
    return {
      pending: items.filter((r) => r.status === 'pending').length,
      approved: items.filter((r) => r.status === 'approved').length,
      rejected: items.filter((r) => r.status === 'rejected').length,
      all: items.length,
    };
  }, [items]);

  const filtered = useMemo(
    () => (tab === 'all' ? items : items.filter((r) => r.status === tab)),
    [items, tab]
  );

  const moderate = async (review: ReviewRecord, status: ReviewRecord['status']) => {
    setBusyId(review.id);
    setError('');
    setNotice('');
    try {
      const now = new Date().toISOString();
      const result = await saveCollectionItem<ReviewRecord>('reviews', {
        ...review,
        status,
        moderatedAt: now,
        moderatedBy: 'admin',
      });
      setItems((prev) => prev.map((r) => (r.id === review.id ? result.item : r)));
      setNotice(
        status === 'approved'
          ? `Отзыв от ${review.name} опубликован. ${result.deploy.message}`
          : `Отзыв от ${review.name} отклонён.`
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (review: ReviewRecord) => {
    if (!window.confirm(`Удалить отзыв от ${review.name}?`)) return;
    setBusyId(review.id);
    setError('');
    setNotice('');
    try {
      await deleteCollectionItem('reviews', review.id);
      setItems((prev) => prev.filter((r) => r.id !== review.id));
      setNotice('Отзыв удалён.');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing || saving) return;
    setError('');
    setNotice('');
    if (!editing.name.trim()) return setError('Укажите имя автора');
    if (!editing.text.trim()) return setError('Укажите текст отзыва');

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const isModerationChange = editing.status !== 'pending' || editing.moderatedAt || editing.source === 'site';
      const payload: ReviewRecord = {
        ...editing,
        carModel: editing.carModel.trim() || 'Не указана',
        moderatedAt: isModerationChange ? now : editing.moderatedAt,
        moderatedBy: isModerationChange ? 'admin' : editing.moderatedBy,
      };
      const result = await saveCollectionItem<ReviewRecord>('reviews', payload);
      setItems((prev) => {
        const exists = prev.some((r) => r.id === result.item.id);
        return exists ? prev.map((r) => (r.id === result.item.id ? result.item : r)) : [result.item, ...prev];
      });
      setEditing(null);
      setNotice(`Отзыв сохранён. ${result.deploy.message}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Отзывы"
        subtitle="Модерация отзывов с сайта и ручное добавление"
        actions={
          <>
            <button type="button" className={btnSecondary} onClick={() => void load()} disabled={loading}>
              Обновить
            </button>
            <button
              type="button"
              className={btnPrimary}
              onClick={() => {
                setEditing(emptyReview());
                setError('');
                setNotice('');
              }}
            >
              + Добавить отзыв
            </button>
          </>
        }
      />

      <div className="space-y-4">
        {error && <Notice type="error">{error}</Notice>}
        {notice && <Notice type="success">{notice}</Notice>}

        {editing && (
          <Panel className="space-y-4 border-accent/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{editing.id ? 'Редактирование отзыва' : 'Новый отзыв'}</h2>
              <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
                Закрыть
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Field label="Имя автора *">
                <input
                  className={inputClass}
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </Field>
              <Field label="Автомобиль">
                <input
                  className={inputClass}
                  value={editing.carModel}
                  onChange={(e) => setEditing({ ...editing, carModel: e.target.value })}
                />
              </Field>
              <Field label="Услуга">
                <input
                  className={inputClass}
                  value={editing.service}
                  onChange={(e) => setEditing({ ...editing, service: e.target.value })}
                  placeholder="Полировка + Керамика"
                />
              </Field>
              <Field label="Оценка">
                <select
                  className={inputClass}
                  value={editing.rating}
                  onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Дата">
                <input
                  type="date"
                  className={inputClass}
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                />
              </Field>
              <Field label="Статус">
                <select
                  className={inputClass}
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as ReviewRecord['status'] })}
                >
                  <option value="pending">На модерации</option>
                  <option value="approved">Опубликован</option>
                  <option value="rejected">Отклонён</option>
                </select>
              </Field>
            </div>
            <Field label="Текст отзыва *">
              <textarea
                className={inputClass}
                rows={4}
                value={editing.text}
                onChange={(e) => setEditing({ ...editing, text: e.target.value })}
              />
            </Field>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={editing.verified}
                onChange={(e) => setEditing({ ...editing, verified: e.target.checked })}
                className="w-4 h-4 rounded border-white/20 accent-[var(--color-accent)]"
              />
              <span>Проверенный отзыв (значок «Проверен»)</span>
            </label>
            <div className="flex gap-2">
              <button type="button" className={btnPrimary} onClick={() => void handleSaveEdit()} disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить отзыв'}
              </button>
              <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
                Отмена
              </button>
            </div>
          </Panel>
        )}

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${tab === t.id
                ? 'bg-accent text-bg-primary font-medium'
                : 'bg-bg-element text-text-secondary hover:text-accent border border-white/10'
                }`}
            >
              {t.label}{' '}
              <span className={`text-[11px] ${tab === t.id ? 'opacity-70' : 'opacity-50'}`}>
                ({counts[t.id]})
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-text-secondary text-sm">Загрузка...</p>
        ) : filtered.length === 0 ? (
          <Panel>
            <p className="text-text-secondary text-sm">
              {tab === 'pending' ? 'Новых отзывов на модерации нет.' : 'Отзывов нет.'}
            </p>
          </Panel>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((review) => (
              <Panel key={review.id} className="space-y-3">
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{review.name}</span>
                      <span className="text-accent text-sm">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                      {review.verified && (
                        <span className="text-[10px] bg-green-500/15 text-green-400 px-1.5 py-0.5 rounded-full">
                          проверен
                        </span>
                      )}
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${review.status === 'approved'
                          ? 'bg-green-500/15 text-green-400'
                          : review.status === 'pending'
                            ? 'bg-yellow-500/15 text-yellow-400'
                            : 'bg-red-500/15 text-red-400'
                          }`}
                      >
                        {STATUS_LABELS[review.status] || review.status}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary/60 mt-1">
                      {review.carModel} · {review.service || 'услуга не указана'} · {review.date}
                    </div>
                  </div>
                  <span className="text-[10px] text-text-secondary/40 shrink-0">
                    {review.source === 'site' ? 'с сайта' : 'вручную'}
                  </span>
                </div>

                <p className="text-text-secondary text-sm whitespace-pre-line break-words">{review.text}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {review.status !== 'approved' && (
                    <button
                      type="button"
                      className={btnPrimary}
                      disabled={busyId === review.id}
                      onClick={() => void moderate(review, 'approved')}
                    >
                      Опубликовать
                    </button>
                  )}
                  {review.status !== 'rejected' && (
                    <button
                      type="button"
                      className={btnSecondary}
                      disabled={busyId === review.id}
                      onClick={() => void moderate(review, 'rejected')}
                    >
                      Отклонить
                    </button>
                  )}
                  {review.status === 'approved' && (
                    <button
                      type="button"
                      className={btnSecondary}
                      disabled={busyId === review.id}
                      onClick={() => void moderate(review, 'pending')}
                    >
                      Снять с публикации
                    </button>
                  )}
                  <button
                    type="button"
                    className={btnSecondary}
                    onClick={() => {
                      setEditing({ ...review });
                      setError('');
                      setNotice('');
                    }}
                  >
                    Редактировать
                  </button>
                  <button
                    type="button"
                    className={btnDanger}
                    disabled={busyId === review.id}
                    onClick={() => void remove(review)}
                  >
                    Удалить
                  </button>
                </div>
              </Panel>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
