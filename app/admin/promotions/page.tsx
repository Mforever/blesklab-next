'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { deleteCollectionItem, listCollection } from '@/lib/admin/client';
import { PageHeader, Panel, Notice, btnPrimary, btnDanger, btnSecondary } from '@/components/admin/ui';
import { formatPromoDiscount } from '@/lib/content/promotions';
import { isPromotionActive, type PromotionRecord } from '@/lib/content/schemas';

const STATUS_LABELS: Record<string, string> = {
  draft: 'черновик',
  published: 'опубликована',
  archived: 'в архиве',
};

export default function AdminPromotionsPage() {
  const [items, setItems] = useState<PromotionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await listCollection<PromotionRecord>('promotions');
        if (!active) return;
        setItems([...data].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0)));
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

  const handleDelete = async (item: PromotionRecord) => {
    if (!window.confirm(`Удалить акцию «${item.title}»?`)) return;
    setDeletingId(item.id);
    setError('');
    try {
      await deleteCollectionItem('promotions', item.id);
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
        title="Акции"
        subtitle="Сезонные предложения, скидки, промокоды и рекламные материалы"
        actions={
          <Link href="/admin/promotions/new" className={btnPrimary}>
            + Новая акция
          </Link>
        }
      />

      {error && (
        <div className="mb-4">
          <Notice type="error">{error}</Notice>
        </div>
      )}

      <Panel>
        {loading ? (
          <p className="text-text-secondary text-sm">Загрузка...</p>
        ) : items.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-text-secondary text-sm mb-4">
              Акций пока нет. Создайте первую акцию — она появится в шапке, на главной, на страницах услуг и на отдельной странице /promo/...
            </p>
            <Link href="/admin/promotions/new" className={btnPrimary}>
              Создать акцию
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((promo) => {
              const active = isPromotionActive(promo);
              const discount = formatPromoDiscount(promo);
              return (
                <div
                  key={promo.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 bg-bg-secondary rounded-xl p-3 border border-white/10"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${active
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-white/10 text-text-secondary'
                          }`}
                      >
                        {active ? 'активна сейчас' : STATUS_LABELS[promo.status] || promo.status}
                      </span>
                      {discount && (
                        <span className="text-[10px] bg-accent/15 text-accent px-2 py-0.5 rounded-full">
                          {discount}
                        </span>
                      )}
                      {promo.promoCode && (
                        <span className="text-[10px] bg-white/5 text-text-secondary px-2 py-0.5 rounded-full">
                          промокод: {promo.promoCode}
                        </span>
                      )}
                      {promo.showInTopBar && (
                        <span className="text-[10px] bg-white/5 text-text-secondary px-2 py-0.5 rounded-full">
                          в шапке
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/admin/promotions/${promo.id}`}
                      className="font-medium text-sm hover:text-accent transition-colors block truncate"
                    >
                      {promo.title}
                    </Link>
                    <div className="text-[11px] text-text-secondary/50 truncate mt-0.5">
                      {promo.shortText}
                    </div>
                    <div className="text-[11px] text-text-secondary/40 mt-0.5">
                      /promo/{promo.slug}
                      {promo.startsAt ? ` · с ${promo.startsAt}` : ''}
                      {promo.endsAt ? ` · до ${promo.endsAt}` : ''}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {active && (
                      <a
                        href={`/promo/${promo.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={btnSecondary}
                      >
                        Открыть ↗
                      </a>
                    )}
                    <Link href={`/admin/promotions/${promo.id}`} className={btnSecondary}>
                      Изменить
                    </Link>
                    <button
                      type="button"
                      className={btnDanger}
                      disabled={deletingId === promo.id}
                      onClick={() => void handleDelete(promo)}
                    >
                      {deletingId === promo.id ? '...' : 'Удалить'}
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
