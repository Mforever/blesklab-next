// app/gallery/GalleryPageClient.tsx
'use client';

import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import PromoBanner from '@/components/promo/PromoBanner';
import type { ProjectRecord, PromotionRecord } from '@/lib/content/schemas';

export default function GalleryPageClient({ projects, promos }: { projects: ProjectRecord[]; promos: PromotionRecord[] }) {
  const sortedProjects = [...projects].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="page-shell">
      <div className="container-custom">
        <Reveal className="mb-10 sm:mb-12">
          <SectionHeading
            as="h1"
            size="page"
            eyebrow="Наши работы"
            title="Портфолио работ — детейлинг в Омске"
            description="Реальные примеры полировки, керамики и бронирования автомобилей"
          />
        </Reveal>
        {sortedProjects.length === 0 ? (
          <p className="text-center text-sm text-text-secondary">Работы скоро появятся.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sortedProjects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 0.05}>
                <Link
                  href={`/gallery/${project.slug}`}
                  className="group card-base card-interactive block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={project.cover.src}
                      alt={project.cover.alt || project.title}
                      fill
                      className="object-cover brightness-[0.62] transition-all duration-700 group-hover:scale-105 group-hover:brightness-[0.8]"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
                      <span className="text-xs text-white/70 transition-colors group-hover:text-white/90 sm:text-sm">
                        {project.title}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-accent/70 transition-all group-hover:gap-1.5 group-hover:text-accent sm:text-sm">
                        Подробнее
                        <span className="text-[10px]">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
        {promos.length > 0 && (
          <div className="mt-12">
            <PromoBanner promotions={promos} />
          </div>
        )}
      </div>
    </div>
  );
}
