import PromoCard from '@/components/promo/PromoCard';
import type { PromotionRecord } from '@/lib/content/schemas';

export default function PromoBlock({ promotions }: { promotions: PromotionRecord[] }) {
  if (promotions.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-bg-primary">
      <div className="container-custom">
        <div className="text-center mb-8 sm:mb-12">
          <span className="inline-block text-accent font-medium text-xs sm:text-sm uppercase tracking-[0.2em] mb-3">
            Акции и специальные предложения
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">Выгодно сейчас</h2>
        </div>
        {promotions.length === 1 ? (
          <div className="max-w-4xl mx-auto">
            <PromoCard promo={promotions[0]} />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {promotions.map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
