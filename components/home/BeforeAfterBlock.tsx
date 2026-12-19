// components/home/BeforeAfterBlock.tsx
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import Reveal from '@/components/ui/Reveal';
import type { BeforeAfterItem } from '@/lib/content/schemas';

export default function BeforeAfterBlock({ items }: { items: BeforeAfterItem[] }) {
  if (items.length === 0) return null;
  const sliderItems = items.map((item) => ({
    id: item.id,
    title: item.title,
    before: item.before,
    after: item.after,
  }));

  return (
    <section className="section-surface section-surface-reverse bg-bg-secondary py-16 sm:py-20">
      <div className="container-custom">
        <Reveal className="mb-8 sm:mb-10">
          <div className="text-center">
            <h2 className="mb-2 text-2xl font-bold sm:text-3xl md:text-4xl">Результаты работы</h2>
            <p className="text-sm text-text-secondary">Передвигайте ползунок, чтобы увидеть разницу</p>
          </div>
        </Reveal>
        <Reveal delay={0.08} y={20}>
          <BeforeAfterSlider items={sliderItems} />
        </Reveal>
      </div>
    </section>
  );
}
