// app/promo/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import PromoCard from '@/components/promo/PromoCard';
import { getActivePromotions, getSiteSettings } from '@/lib/content/repository';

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
        ) : promos.length === 1 ? (
          <div className="max-w-4xl mx-auto">
            <PromoCard promo={promos[0]} />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {promos.map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
