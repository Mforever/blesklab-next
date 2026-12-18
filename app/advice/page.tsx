// app/advice/page.tsx
import { getActivePromotions, getAllArticles } from '@/lib/content/repository';
import AdvicePageClient from './AdvicePageClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Советы по детейлингу в Омске',
  description:
    'Полезные статьи от детейлинг-студии Лаборатория блеска в Омске. Узнайте, как сохранить автомобиль в идеальном состоянии.',
  openGraph: {
    title: 'Советы по детейлингу в Омске | Лаборатория блеска',
    description: 'Статьи о полировке, керамике и бронировании автомобиля.',
  },
  alternates: {
    canonical: 'https://blesklab.ru/advice',
  },
};

export default function AdvicePage() {
  const articles = getAllArticles();
  const promos = getActivePromotions();
  return <AdvicePageClient articles={articles} promos={promos} />;
}
