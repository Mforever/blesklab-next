// app/pdr/page.tsx
import PdrPageClient from './PdrPageClient';
import type { Metadata } from 'next';
import { getBeforeAfterByService } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'PDR — беспокрасочное удаление вмятин в Омске',
  description:
    'Беспокрасочное удаление вмятин (PDR) в Омске: град, парковочные вмятины, вмятины от дверей. Сохраняем заводской лак. Оцените ремонт по фото — цены от 2 000 ₽.',
  openGraph: {
    title: 'PDR — беспокрасочное удаление вмятин в Омске | Лаборатория блеска',
    description:
      'Убираем вмятины без покраски и шпатлёвки. Заводское покрытие остаётся целым. Пришлите фото — оценим стоимость.',
  },
  alternates: {
    canonical: 'https://blesklab.ru/pdr',
  },
};

export default function PdrPage() {
  const beforeAfter = getBeforeAfterByService('pdr');
  return <PdrPageClient beforeAfterItems={beforeAfter} />;
}
