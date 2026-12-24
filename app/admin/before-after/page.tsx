'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Field,
  ImageUrlField,
  Notice,
  PageHeader,
  Panel,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
} from '@/components/admin/ui';
import { deleteCollectionItem, listCollection, saveCollectionItem } from '@/lib/admin/client';
import type { BeforeAfterItem } from '@/lib/content/schemas';

const SERVICE_OPTIONS: { id: BeforeAfterItem['service']; label: string }[] = [
  { id: 'polish', label: 'Полировка кузова' },
  { id: 'scratch_repair', label: 'Реставрация сколов и царапин' },
  { id: 'ceramic', label: 'Керамическое покрытие' },
  { id: 'ppf', label: 'Бронирование плёнкой' },
  { id: 'pdr', label: 'Беспокрасочное удаление вмятин (PDR)' },
];

function emptyItem(order: number): BeforeAfterItem {
  return {
    id: '',
    title: '',
    before: '',
    after: '',
    service: 'polish',
    status: 'published',
    order,
  };
}

export default function AdminBeforeAfterPage() {
  const [items, setItems] = useState<BeforeAfterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<BeforeAfterItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listCollection<BeforeAfterItem>('beforeAfter');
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
        const data = await listCollection<BeforeAfterItem>('beforeAfter');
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

  const grouped = useMemo(() => {
    const map = new Map<BeforeAfterItem['service'], BeforeAfterItem[]>();
    for (const service of SERVICE_OPTIONS) map.set(service.id, []);
    for (const item of items) {
      if (!map.has(item.service)) map.set(item.service, []);
      map.get(item.service)!.push(item);
    }
    return map;
  }, [items]);

  const handleSave = async () => {
    if (!editing || saving) return;
    setError('');
    setNotice('');
    if (!editing.title.trim()) return setError('Укажите название работы');
    if (!editing.before.trim()) return setError('Добавьте фото «до»');
    if (!editing.after.trim()) return setError('Добавьте фото «после»');

    setSaving(true);
    try {
      const result = await saveCollectionItem<BeforeAfterItem>('beforeAfter', {
        ...editing,
        title: editing.title.trim(),
        before: editing.before.trim(),
        after: editing.after.trim(),
        order: Number(editing.order) || 0,
      });
      setItems((prev) => {
        const exists = prev.some((item) => item.id === result.item.id);
        const next = exists
          ? prev.map((item) => (item.id === result.item.id ? result.item : item))
          : [...prev, result.item];
        return next.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      });
      setEditing(null);
      setNotice(`Сохранено. ${result.deploy.message}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: BeforeAfterItem) => {
    if (!window.confirm(`Удалить блок «${item.title}»?`)) return;
    setBusyId(item.id);
    setError('');
    setNotice('');
    try {
      await deleteCollectionItem('beforeAfter', item.id);
      setItems((prev) => prev.filter((existing) => existing.id !== item.id));
      setNotice('Блок удалён.');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const serviceLabel = (id: BeforeAfterItem['service']) =>
    SERVICE_OPTIONS.find((o) => o.id === id)?.label || id;

  return (
    <div>
      <PageHeader
        title="Блоки «до/после»"
        subtitle="Фотографии «до и после» на главной странице и страницах услуг"
        actions={
          <>
            <button type="button" className={btnSecondary} onClick={() => void load()} disabled={loading}>
              Обновить
            </button>
            <button
              type="button"
              className={btnPrimary}
              onClick={() => {
                setEditing(emptyItem(items.length));
                setError('');
                setNotice('');
              }}
            >
              + Добавить блок
            </button>
          </>
        }
      />

      <div className="space-y-4">
        <Notice type="info">
          Формат пар: 16:10, одинаковые ракурс, свет и кроп. На главной показываются только пары «Полировка кузова»; на /polish, /scratch-repair, /pdr, /ceramic и /ppf — пары соответствующей услуги.
        </Notice>
        {error && <Notice type="error">{error}</Notice>}
        {notice && <Notice type="success">{notice}</Notice>}

        {editing && (
          <Panel className="space-y-4 border-accent/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{editing.id ? 'Редактирование блока' : 'Новый блок'}</h2>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full ${editing.status === 'published'
                    ? 'bg-green-500/15 text-green-400'
                    : 'bg-white/10 text-text-secondary'
                    }`}
                >
                  {editing.status === 'published' ? 'опубликован' : 'черновик'}
                </span>
                <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
                  Закрыть
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Field label="Название работы *">
                <input
                  className={inputClass}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="BMW X5"
                />
              </Field>
              <Field label="Услуга">
                <select
                  className={inputClass}
                  value={editing.service}
                  onChange={(e) =>
                    setEditing({ ...editing, service: e.target.value as BeforeAfterItem['service'] })
                  }
                >
                  {SERVICE_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Статус">
                <select
                  className={inputClass}
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as BeforeAfterItem['status'] })
                  }
                >
                  <option value="published">Опубликован</option>
                  <option value="draft">Черновик</option>
                </select>
              </Field>
              <Field label="Порядок" hint="Меньшее число — выше">
                <input
                  type="number"
                  className={inputClass}
                  value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 0 })}
                />
              </Field>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImageUrlField
                label="Фото «До» *"
                value={editing.before}
                onChange={(before) => setEditing({ ...editing, before })}
                folder="before-after"
              />
              <ImageUrlField
                label="Фото «После» *"
                value={editing.after}
                onChange={(after) => setEditing({ ...editing, after })}
                folder="before-after"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" className={btnPrimary} onClick={() => void handleSave()} disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить блок'}
              </button>
              <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
                Отмена
              </button>
            </div>
          </Panel>
        )}

        {loading ? (
          <p className="text-text-secondary text-sm">Загрузка...</p>
        ) : items.length === 0 ? (
          <Panel>
            <p className="text-text-secondary text-sm">Блоков «до/после» пока нет.</p>
          </Panel>
        ) : (
          SERVICE_OPTIONS.map((service) => {
            const list = grouped.get(service.id) || [];
            if (list.length === 0) return null;
            return (
              <Panel key={service.id} className="space-y-3">
                <h2 className="font-semibold">{serviceLabel(service.id)}</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {list.map((item) => (
                    <div key={item.id} className="bg-bg-secondary rounded-lg p-3 space-y-3 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-medium text-sm break-words">{item.title}</div>
                          <div className="text-[11px] text-text-secondary/60">
                            порядок: {item.order} · {item.status === 'published' ? 'опубликован' : 'черновик'}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            className={btnSecondary}
                            onClick={() => {
                              setEditing({ ...item });
                              setError('');
                              setNotice('');
                            }}
                          >
                            Редактировать
                          </button>
                          <button
                            type="button"
                            className={btnDanger}
                            disabled={busyId === item.id}
                            onClick={() => void remove(item)}
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-lg overflow-hidden bg-bg-primary aspect-video border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.before} alt={`${item.title} — до`} className="w-full h-full object-cover" />
                        </div>
                        <div className="rounded-lg overflow-hidden bg-bg-primary aspect-video border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.after} alt={`${item.title} — после`} className="w-full h-full object-cover" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            );
          })
        )}
      </div>
    </div>
  );
}
