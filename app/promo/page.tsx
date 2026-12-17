// app/promo/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { getActivePromotions, getSiteSettings } from '@/lib/content/repository';
import { formatPromoDiscount } from '@/lib/content/promotions';

export const metadata: Metadata = {
  title: 'Акции и специальные предложения',
  description:
    'Действующие акции, скидки и специальные предложения детейлинг-студии Лаборатория блеска в Омске.',
  alternates: {
    canonical: 'https://blesklab.ru/promo',
  },
};

export default function PromoListPage() {
  const promos = getActivePromotions();
  const site = getSiteSettings();

  return (
    <div className="min-h-screen bg-bg-primary pt-24 sm:pt-32 pb-20">
      <div className="container-custom">
        <div className="text-center mb-10 sm:mb-12">
          <span className="inline-block text-accent font-medium text-sm uppercase tracking-[0.2em] mb-4">
            Акции
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4">
            Акции и специальные предложения
          </h1>
          <div className="w-20 h-1 bg-accent mx-auto mb-6 rounded-full" />
          <p className="text-text-secondary max-w-2xl mx-auto text-sm sm:text-base">
            Выгодные предложения на детейлинг в {site.addressCity}. Следите за обновлениями — мы регулярно запускаем новые акции.
          </p>
        </div>

        {promos.length === 0 ? (
          <div className="text-center bg-bg-element rounded-2xl p-8 sm:p-12 max-w-2xl mx-auto border border-white/5">
            <Icon name="FaGift" className="text-4xl text-accent/60 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Сейчас активных акций нет</h2>
            <p className="text-text-secondary text-sm mb-6">
              Но у нас всегда есть выгодные пакеты и скидки на комплексы. Запишитесь на консультацию — подберём лучший вариант.
            </p>
            <Link
              href="/contacts"
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-bg-primary rounded-xl font-medium transition-all"
            >
              Связаться с нами
              <Icon name="FaArrowRight" className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {promos.map((promo) => {
              const discount = formatPromoDiscount(promo);
              return (
                <Link
                  key={promo.id}
                  href={`/promo/${promo.slug}`}
                  className="group block rounded-2xl border border-white/10 bg-bg-element hover:border-accent/40 transition-all overflow-hidden"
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
                    <h2 className="text-lg sm:text-xl font-bold mb-2 group-hover:text-accent transition-colors">
                      {promo.title}
                    </h2>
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
            })}
          </div>
        )}
      </div>
    </div>
  );
}
