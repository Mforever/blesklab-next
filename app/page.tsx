// app/page.tsx
import type { Metadata } from 'next';
import Hero from '@/components/home/Hero';
import Services from '@/components/home/Services';
import Advantages from '@/components/home/Advantages';
import BeforeAfterBlock from '@/components/home/BeforeAfterBlock';
import VideoReels from '@/components/home/VideoReels';
import GalleryPreview from '@/components/home/GalleryPreview';
import Reviews from '@/components/home/Reviews';
import FAQ from '@/components/home/FAQ';
import Contacts from '@/components/home/Contacts';
import PromoBlock from '@/components/home/PromoBlock';
import {
  getActivePromotions,
  getAllProjects,
  getAllReels,
  getApprovedReviews,
  getBeforeAfterByService,
} from '@/lib/content/repository';

export const metadata: Metadata = {
  title: 'Детейлинг в Омске — полировка, керамика, бронирование',
  description:
    'Детейлинг-студия в Омске. Профессиональная полировка кузова, керамическое покрытие, бронирование плёнкой. Работаем с 2016 года, гарантия, качество.',
  alternates: {
    canonical: 'https://blesklab.ru/',
  },
};

export default function HomePage() {
  const promotions = getActivePromotions().filter((p) => p.showOnHome);
  const reels = getAllReels();
  const projects = getAllProjects();
  const reviews = getApprovedReviews();
  const beforeAfter = getBeforeAfterByService('polish');

  return (
    <>
      <Hero />
      <Services />
      <Advantages />
      <BeforeAfterBlock items={beforeAfter} />
      <PromoBlock promotions={promotions} />
      <VideoReels items={reels} />
      <GalleryPreview projects={projects} />
      <Reviews reviews={reviews} />
      <FAQ />
      <Contacts />
    </>
  );
}
