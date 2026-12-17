// components/home/BeforeAfterBlock.tsx
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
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
    <section className="py-16 sm:py-20 bg-bg-secondary">
      <div className="container-custom">
        <div className="text-center mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">Результаты работы</h2>
          <p className="text-text-secondary text-sm">Передвигайте ползунок, чтобы увидеть разницу</p>
        </div>
        <BeforeAfterSlider items={sliderItems} />
      </div>
    </section>
  );
}
