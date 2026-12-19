// app/polish/page.tsx
import PolishPageClient from './PolishPageClient';
import type { Metadata } from 'next';
import { getBeforeAfterByService } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Полировка кузова в Омске — цены от 12 000 ₽',
  description:
    'Профессиональная полировка кузова в Омске. Удаление царапин, голограмм и паутины. Цены от 12 000 ₽, работаем с 2016 года, гарантия, качество.',
  openGraph: {
    title: 'Полировка кузова в Омске | Лаборатория блеска',
    description:
      'Профессиональная полировка кузова в Омске. Вернём блеск и глубину цвета вашему автомобилю.',
  },
  alternates: {
    canonical: 'https://blesklab.ru/polish',
  },
};

export default function PolishPage() {
  const beforeAfter = getBeforeAfterByService('polish');
  return <PolishPageClient beforeAfterItems={beforeAfter} />;
}
