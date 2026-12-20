import PromoCard from '@/components/promo/PromoCard';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import type { PromotionRecord } from '@/lib/content/schemas';

export default function PromoBlock({ promotions }: { promotions: PromotionRecord[] }) {
  if (promotions.length === 0) return null;

  return (
    <section className="section-surface bg-bg-primary py-16 sm:py-20">
      <div className="container-custom">
        <Reveal className="mb-8 sm:mb-12">
          <SectionHeading eyebrow="Акции" title="Выгодно сейчас" />
        </Reveal>
        {promotions.length === 1 ? (
          <Reveal className="mx-auto max-w-3xl" delay={0.06}>
            <PromoCard promo={promotions[0]} />
          </Reveal>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {promotions.map((promo, index) => (
              <Reveal key={promo.id} delay={index * 0.06} className="h-full">
                <PromoCard promo={promo} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
