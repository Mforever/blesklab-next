// app/promo/page.tsx
import type { Metadata } from 'next';
import Icon from '@/components/ui/Icon';
import Button from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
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
    <div className="page-shell">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <SectionHeading
            as="h1"
            size="page"
            eyebrow="Акции"
            title="Акции и специальные предложения"
            description={`Выгодные предложения на детейлинг в ${site.addressCity}. Следите за обновлениями — мы регулярно запускаем новые акции.`}
          />
        </Reveal>

        {promos.length === 0 ? (
          <Reveal>
            <div className="card-base mx-auto max-w-2xl p-8 text-center sm:p-12">
              <Icon name="FaGift" className="mx-auto mb-4 text-4xl text-accent/60" />
              <h2 className="mb-2 text-xl font-bold">Сейчас активных акций нет</h2>
              <p className="mb-6 text-sm leading-relaxed text-text-secondary">
                Но у нас всегда есть выгодные пакеты и скидки на комплексы. Запишитесь на консультацию — подберём лучший вариант.
              </p>
              <Button href="/contacts">
                Связаться с нами
                <Icon name="FaArrowRight" className="h-3 w-3" />
              </Button>
            </div>
          </Reveal>
        ) : promos.length === 1 ? (
          <div className="mx-auto max-w-4xl">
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
