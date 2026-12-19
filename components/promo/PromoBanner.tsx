'use client';

import Icon from '@/components/ui/Icon';
import Button from '@/components/ui/Button';
import type { PromotionRecord } from '@/lib/content/schemas';
import { formatPromoDiscount } from '@/lib/content/promotions';

export default function PromoBanner({ promotions, compact = false }: { promotions: PromotionRecord[]; compact?: boolean }) {
  if (!promotions || promotions.length === 0) return null;

  return (
    <div className={compact ? 'space-y-3' : 'container-custom space-y-4'}>
      {promotions.map((promo) => {
        const discount = formatPromoDiscount(promo);
        return (
          <div
            key={promo.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-accent/25 bg-gradient-to-r from-accent/15 via-accent/5 to-transparent p-5 transition-colors duration-300 hover:border-accent/40 sm:flex-row sm:items-center sm:p-6"
          >
            <div className="flex items-start gap-4">
              <div className="icon-tile">
                <Icon name="FaGift" className="h-5 w-5" />
              </div>
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold sm:text-lg">{promo.title}</h3>
                  {discount && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-bg-primary sm:text-xs">
                      {discount}
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-secondary sm:text-sm">{promo.shortText}</p>
                {promo.promoCode && (
                  <p className="mt-1 text-xs text-accent">
                    Промокод: <span className="font-semibold">{promo.promoCode}</span>
                  </p>
                )}
                {promo.endsAt && (
                  <p className="mt-1 text-[11px] text-text-secondary/50">
                    Действует до {promo.endsAt.split('-').reverse().join('.')}
                  </p>
                )}
              </div>
            </div>
            <Button href={`/promo/${promo.slug}`} className="shrink-0">
              {promo.ctaLabel || 'Подробнее'}
              <Icon name="FaArrowRight" className="h-3 w-3" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
