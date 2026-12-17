// app/scratch-repair/page.tsx
import ScratchRepairPageClient from './ScratchRepairPageClient';
import type { Metadata } from 'next';
import { getBeforeAfterByService } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Реставрация сколов и царапин в Омске — от 1 500 ₽',
  description:
    'Локальная реставрация сколов и царапин в Омске. Устраняем повреждения ЛКП без перекраски детали. Сохраняем заводской лак. Цены от 1 500 ₽.',
  openGraph: {
    title: 'Реставрация сколов и царапин в Омске | Лаборатория блеска',
    description:
      'Локальный ремонт сколов и царапин без перекраски. Сохраняем заводское покрытие, возвращаем идеальный вид.',
  },
  alternates: {
    canonical: 'https://blesklab.ru/scratch-repair',
  },
};

export default function ScratchRepairPage() {
  const beforeAfter = getBeforeAfterByService('scratch_repair');
  return <ScratchRepairPageClient beforeAfterItems={beforeAfter} />;
}
