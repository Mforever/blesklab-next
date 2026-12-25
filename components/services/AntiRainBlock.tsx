'use client';

import Link from 'next/link';
import Button from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { useModalContext } from '@/contexts/ModalContext';
import { useSite } from '@/contexts/SiteContext';

interface AntiRainBlockProps {
  source: string;
  className?: string;
}

/**
 * Блок услуги «Антидождь» с ценами из настроек сайта.
 * Используется на страницах керамики и полировки.
 */
export default function AntiRainBlock({ source, className = '' }: AntiRainBlockProps) {
  const site = useSite();
  const { openModal } = useModalContext();
  const prices = site.prices.hydrophobic;

  if (!prices || prices.items.length === 0) return null;

  const handleBooking = (item: (typeof prices.items)[number]) => {
    openModal({
      serviceType: 'general',
      serviceName: `Антидождь — ${item.name} (${item.price.toLocaleString('ru-RU')} ₽)`,
      source,
    });
  };

  return (
    <div id="antirain" className={`scroll-mt-28 ${className}`}>
      <div className="rounded-2xl border border-accent/15 bg-accent/5 p-5 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.15em] text-accent">
              Дополнительно
            </span>
            <h3 className="mt-1 text-xl font-bold sm:text-2xl">{prices.title}</h3>
            {prices.note && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">{prices.note}</p>
            )}
          </div>
          <div className="icon-tile hidden shrink-0 sm:flex">
            <Icon name="FaTint" className="text-lg" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {prices.items.map((item) => (
            <div key={item.id} className="card-base flex flex-col p-4 sm:p-5">
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <h4 className="text-base font-semibold">{item.name}</h4>
                <span className="shrink-0 text-lg font-bold text-accent">
                  {item.price.toLocaleString('ru-RU')} ₽
                </span>
              </div>
              {item.description && (
                <p className="mb-4 text-xs leading-relaxed text-text-secondary">{item.description}</p>
              )}
              <Button
                variant="outline"
                fullWidth
                className="mt-auto"
                onClick={() => handleBooking(item)}
              >
                Записаться
              </Button>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-text-secondary/70">
          Как готовят стёкла и чем профессиональный состав отличается от спрея из супермаркета —{' '}
          <Link href="/advice/antirain-glass-coating" className="text-accent hover:underline">
            в статье «Антидождь на авто»
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
