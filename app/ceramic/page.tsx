// app/ceramic/page.tsx
import CeramicPageClient from './CeramicPageClient';
import type { Metadata } from 'next';
import { getBeforeAfterByService } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Керамическое покрытие в Омске — от 24 000 ₽',
  description:
    'Керамическое покрытие кузова в Омске. Защита от УФ, реагентов и царапин. Гидрофобный эффект, блеск на годы. Цены от 24 000 ₽.',
  openGraph: {
    title: 'Керамическое покрытие в Омске | Лаборатория блеска',
    description:
      'Профессиональное керамическое покрытие кузова. Защита на 2–5 лет, гидрофобный эффект 115°.',
  },
  alternates: {
    canonical: 'https://blesklab.ru/ceramic',
  },
};

export default function CeramicPage() {
  const beforeAfter = getBeforeAfterByService('ceramic');
  return <CeramicPageClient beforeAfterItems={beforeAfter} />;
}