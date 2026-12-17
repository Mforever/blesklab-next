// app/gallery/page.tsx
import GalleryPageClient from './GalleryPageClient';
import type { Metadata } from 'next';
import { getAllProjects } from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Портфолио работ — детейлинг в Омске',
  description:
    'Портфолио детейлинг-студии Лаборатория блеска в Омске. Реальные работы: полировка, керамическое покрытие, бронирование плёнкой.',
  openGraph: {
    title: 'Портфолио работ — детейлинг в Омске | Лаборатория блеска',
    description:
      'Реальные проекты: полировка, керамика, бронирование. BMW, Mercedes, Audi и другие автомобили.',
  },
  alternates: {
    canonical: 'https://blesklab.ru/gallery',
  },
};

export default function GalleryPage() {
  const projects = getAllProjects();
  return <GalleryPageClient projects={projects} />;
}
