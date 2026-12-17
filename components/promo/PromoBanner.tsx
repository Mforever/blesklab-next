'use client';

import Link from 'next/link';
import Icon from '@/components/ui/Icon';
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
            className="rounded-2xl border border-accent/30 bg-gradient-to-r from-accent/15 via-accent/5 to-transparent p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-accent/20 text-accent flex items-center justify-center shrink-0">
                <Icon name="FaGift" className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-bold text-base sm:text-lg">{promo.title}</h3>
                  {discount && (
                    <span className="bg-accent text-bg-primary text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full">
                      {discount}
                    </span>
                  )}
                </div>
                <p className="text-text-secondary text-xs sm:text-sm">{promo.shortText}</p>
                {promo.promoCode && (
                  <p className="text-accent text-xs mt-1">
                    Промокод: <span className="font-semibold">{promo.promoCode}</span>
                  </p>
                )}
                {promo.endsAt && (
                  <p className="text-text-secondary/50 text-[11px] mt-1">
                    Действует до {promo.endsAt.split('-').reverse().join('.')}
                  </p>
                )}
              </div>
            </div>
            <Link
              href={`/promo/${promo.slug}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl text-sm font-medium transition-all shrink-0"
            >
              {promo.ctaLabel || 'Подробнее'}
              <Icon name="FaArrowRight" className="w-3 h-3" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
