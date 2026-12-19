import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import type { PromotionRecord } from '@/lib/content/schemas';
import { formatPromoDiscount } from '@/lib/content/promotions';

export default function PromoCard({ promo }: { promo: PromotionRecord }) {
  const discount = formatPromoDiscount(promo);
  return (
    <Link
      href={`/promo/${promo.slug}`}
      className="group block overflow-hidden rounded-2xl border border-white/10 bg-bg-element transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_18px_45px_rgba(0,0,0,0.35),0_0_28px_rgba(145,203,125,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
    >
      {promo.image?.src && (
        <div className="relative aspect-[16/7] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={promo.image.src}
            alt={promo.image.alt || promo.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-element via-bg-element/30 to-transparent" />
        </div>
      )}
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {promo.badge && (
            <span className="bg-accent/20 text-accent text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full">
              {promo.badge}
            </span>
          )}
          {discount && (
            <span className="bg-accent text-bg-primary text-[10px] font-bold px-2 py-1 rounded-full">
              {discount}
            </span>
          )}
        </div>
        <h3 className="text-lg sm:text-xl font-bold mb-2 group-hover:text-accent transition-colors">
          {promo.title}
        </h3>
        <p className="text-text-secondary text-sm mb-4">{promo.shortText}</p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-accent text-sm font-medium inline-flex items-center gap-2 group-hover:gap-3 transition-all">
            {promo.ctaLabel || 'Подробнее об акции'}
            <Icon name="FaArrowRight" className="w-3 h-3" />
          </span>
          {promo.endsAt && (
            <span className="text-text-secondary/40 text-xs">
              до {promo.endsAt.split('-').reverse().join('.')}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
